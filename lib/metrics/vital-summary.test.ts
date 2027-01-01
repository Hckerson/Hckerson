import { describe, expect, it } from "vitest";
import { VITAL_LIMITS, VITAL_NAMES, VITAL_THRESHOLDS } from "@/lib/metrics/constants";
import { parseBeaconDay } from "@/lib/metrics/vital-histogram";
import {
    bucketEdges,
    buildVitalsReport,
    compareWeeks,
    isEmptyReport,
    p75Range,
    sampleCount,
    summariseVital,
    vitalShares,
} from "@/lib/metrics/vital-summary";
import type { VitalHistogram } from "@/lib/types/metrics";

const lcp = (buckets: Record<string, number>): VitalHistogram => ({ name: "LCP", route: "/", buckets });

describe("thresholds", () => {
    it.each(VITAL_NAMES)("puts the %s good and poor thresholds on bucket edges", (name) => {
        const edges: readonly number[] = VITAL_LIMITS[name].buckets;
        expect(edges).toContain(VITAL_THRESHOLDS[name].good);
        expect(edges).toContain(VITAL_THRESHOLDS[name].poor);
    });
});

describe("bucketEdges", () => {
    it("gives each bucket its lower and upper bound, with the overflow up to the clamp", () => {
        const edges = bucketEdges("INP");
        expect(edges[0]).toEqual({ key: "50", lower: 0, upper: 50 });
        expect(edges.at(-1)).toEqual({ key: "inf", lower: 1000, upper: 20_000 });
    });
});

describe("p75Range", () => {
    it("returns the bucket holding the 75th percentile sample", () => {
        expect(p75Range(lcp({ "1000": 2, "2500": 1, "4000": 1 }))).toEqual({ lower: 2000, upper: 2500 });
        expect(p75Range(lcp({ "1000": 3, "2500": 1 }))).toEqual({ lower: 500, upper: 1000 });
    });

    it("reports the overflow bucket up to the clamp", () => {
        expect(p75Range(lcp({ inf: 4 }))).toEqual({ lower: 10_000, upper: 60_000 });
    });
});

describe("vitalShares", () => {
    it("splits samples at Google's thresholds", () => {
        const shares = vitalShares(lcp({ "2500": 2, "3000": 1, "4000": 1, "5000": 1, inf: 1 }));
        expect(shares.good).toBeCloseTo(2 / 6);
        expect(shares.needsImprovement).toBeCloseTo(2 / 6);
        expect(shares.poor).toBeCloseTo(2 / 6);
    });

    it("splits CLS at 0.1 and 0.25", () => {
        const shares = vitalShares({ name: "CLS", route: "/", buckets: { "0.1": 1, "0.25": 1, "0.3": 2 } });
        expect(shares).toEqual({ good: 0.25, needsImprovement: 0.25, poor: 0.5 });
    });
});

describe("summariseVital", () => {
    it("counts n and flags too few samples below the minimum", () => {
        const histogram = lcp({ "1000": 3 });
        expect(sampleCount(histogram)).toBe(3);
        expect(summariseVital(histogram, 4).enough).toBe(false);
        expect(summariseVital(histogram, 3).enough).toBe(true);
    });
});

describe("compareWeeks", () => {
    it("pairs this week with last week by route and vital, keeping one-sided rows", () => {
        const now = summariseVital(lcp({ "1000": 1 }));
        const before = summariseVital({ name: "INP", route: "/", buckets: { "200": 1 } });
        const rows = compareWeeks([now], [before, now]);
        expect(rows.map(({ name, route }) => `${route} ${name}`)).toEqual(["/ LCP", "/ INP"]);
        expect(rows[0]?.previous).toEqual(now);
        expect(rows[1]?.current).toBeUndefined();
    });
});

describe("buildVitalsReport", () => {
    it("totals beacons, lists capped days and spots an empty fortnight", () => {
        const current = [parseBeaconDay("2026-12-30", { beacons: 5, "LCP|/|1000": 5 }), parseBeaconDay("2026-12-31", { beacons: 10 })];
        const previous = [parseBeaconDay("2026-12-23", null)];
        const report = buildVitalsReport(current, previous, 10);
        expect(report.current).toMatchObject({ beacons: 15, cappedDays: ["2026-12-31"] });
        expect(report.rows).toHaveLength(1);
        expect(isEmptyReport(report)).toBe(false);
        expect(isEmptyReport(buildVitalsReport(previous, previous, 10))).toBe(true);
    });
});
