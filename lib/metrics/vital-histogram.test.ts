import { describe, expect, it } from "vitest";
import { mergeDays, mergeHistograms, parseBeaconDay } from "@/lib/metrics/vital-histogram";

describe("parseBeaconDay", () => {
    it("reads the beacon budget and one histogram per route and vital", () => {
        const day = parseBeaconDay("2026-12-31", {
            beacons: "40",
            visit: 38,
            "LCP|/|2500": "3",
            "LCP|/|3000": 1,
            "INP|/|200": 2,
            "CLS|/writing|0.05": 4,
        });
        expect(day.beacons).toBe(40);
        expect(day.histograms).toEqual([
            { name: "LCP", route: "/", buckets: { "2500": 3, "3000": 1 } },
            { name: "INP", route: "/", buckets: { "200": 2 } },
            { name: "CLS", route: "/writing", buckets: { "0.05": 4 } },
        ]);
    });

    it("drops unknown vitals, unknown buckets, bad counts and malformed fields", () => {
        const day = parseBeaconDay("2026-12-31", {
            "FID|/|100": 2,
            "LCP|/|2600": 2,
            "LCP|/|2500": "nope",
            "LCP|/|2500|x": 2,
            "LCP||2500": 2,
            "LCP|/|inf": 1,
        });
        expect(day.histograms).toEqual([{ name: "LCP", route: "/", buckets: { inf: 1 } }]);
    });

    it("treats a missing hash as an empty day", () => {
        expect(parseBeaconDay("2026-12-31", null)).toEqual({ day: "2026-12-31", beacons: 0, histograms: [] });
    });
});

describe("mergeHistograms", () => {
    it("adds bucket counts per route and vital without touching its input", () => {
        const first = { name: "LCP" as const, route: "/", buckets: { "2500": 3 } };
        const second = { name: "LCP" as const, route: "/", buckets: { "2500": 2, "3000": 1 } };
        expect(mergeHistograms([first, second])).toEqual([{ name: "LCP", route: "/", buckets: { "2500": 5, "3000": 1 } }]);
        expect(first.buckets).toEqual({ "2500": 3 });
    });

    it("merges a week of days", () => {
        const days = [
            parseBeaconDay("2026-12-30", { "INP|/|200": 1 }),
            parseBeaconDay("2026-12-31", { "INP|/|200": 2, "INP|/work|500": 1 }),
        ];
        expect(mergeDays(days)).toEqual([
            { name: "INP", route: "/", buckets: { "200": 3 } },
            { name: "INP", route: "/work", buckets: { "500": 1 } },
        ]);
    });
});
