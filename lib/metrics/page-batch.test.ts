import { describe, expect, it } from "vitest";
import { BEACON_PAYLOAD_LIMITS } from "@/lib/metrics/constants";
import { createPageBatch, isVitalName } from "@/lib/metrics/page-batch";

describe("createPageBatch", () => {
    it("drains one payload per viewed path with its latest vitals, then empties", () => {
        const batch = createPageBatch("visit");
        batch.addView("/");
        batch.addVital("/", "LCP", 1234.6);
        batch.addVital("/", "CLS", 0.012345);
        batch.addVital("/", "CLS", 0.023456);
        batch.addView("/work");

        expect(batch.drain()).toEqual([
            { kind: "visit", path: "/", views: 1, vitals: { LCP: 1235, CLS: 0.0235 } },
            { kind: "visit", path: "/work", views: 1 },
        ]);
        expect(batch.drain()).toEqual([]);
    });

    it("counts repeat views of a path and caps them", () => {
        const batch = createPageBatch("visit");
        for (let view = 0; view < BEACON_PAYLOAD_LIMITS.viewsMax + 5; view += 1) batch.addView("/");
        expect(batch.drain()).toEqual([{ kind: "visit", path: "/", views: BEACON_PAYLOAD_LIMITS.viewsMax }]);
    });

    it("never sends a vital without a view, so a visit is not counted twice", () => {
        const batch = createPageBatch("visit");
        batch.addView("/");
        batch.drain();
        batch.addVital("/", "INP", 80);
        expect(batch.drain()).toEqual([]);
    });

    it("ignores negative and non-finite values", () => {
        const batch = createPageBatch("visit");
        batch.addView("/");
        batch.addVital("/", "LCP", -1);
        batch.addVital("/", "INP", Number.NaN);
        expect(batch.drain()).toEqual([{ kind: "visit", path: "/", views: 1 }]);
    });
});

describe("isVitalName", () => {
    it("accepts only the reported core vitals", () => {
        expect(isVitalName("LCP")).toBe(true);
        expect(isVitalName("TTFB")).toBe(false);
    });
});
