import { describe, expect, it } from "vitest";
import { BEACON_PAYLOAD_LIMITS } from "@/lib/metrics/constants";
import { beaconSchema } from "@/lib/validations/metrics";

describe("beaconSchema", () => {
    it("accepts a bare visit and defaults to one view", () => {
        expect(beaconSchema.parse({ kind: "visit" })).toEqual({ kind: "visit", views: 1 });
    });

    it("accepts a batched page view and clamps the view count", () => {
        expect(
            beaconSchema.parse({ kind: "visit", path: "/work", views: 99, vitals: { LCP: 1200, CLS: 0.01 } }),
        ).toEqual({ kind: "visit", path: "/work", views: BEACON_PAYLOAD_LIMITS.viewsMax, vitals: { LCP: 1200, CLS: 0.01 } });
    });

    it("rejects unknown keys, unknown vitals, negative values and long paths", () => {
        const rejected = [
            { kind: "visit", email: "a@b.c" },
            { kind: "visit", vitals: { TTFB: 10 } },
            { kind: "visit", vitals: { LCP: -1 } },
            { kind: "visit", views: 0 },
            { kind: "visit", path: "/".repeat(BEACON_PAYLOAD_LIMITS.pathMax + 1) },
            { kind: "enquiry-sent" },
        ];
        for (const body of rejected) expect(beaconSchema.safeParse(body).success).toBe(false);
    });
});
