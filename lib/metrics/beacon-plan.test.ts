import { describe, expect, it } from "vitest";
import { planBeaconWrite } from "@/lib/metrics/beacon-plan";

describe("planBeaconWrite", () => {
    it("counts the views and one bucket per vital on an allowed route", () => {
        expect(planBeaconWrite({ kind: "visit", path: "/work/launch", views: 2, vitals: { LCP: 1800, INP: 90 } })).toEqual([
            { field: "visit", by: 2 },
            { field: "LCP|/work/[slug]|2000", by: 1 },
            { field: "INP|/work/[slug]|100", by: 1 },
        ]);
    });

    it("counts the visit but drops vitals for a path outside the allowlist", () => {
        expect(planBeaconWrite({ kind: "visit", path: "/secret?token=1", views: 1, vitals: { LCP: 1800 } })).toEqual([
            { field: "visit", by: 1 },
        ]);
    });

    it("counts a bare visit beacon", () => {
        expect(planBeaconWrite({ kind: "proof-visit", views: 1 })).toEqual([{ field: "proof-visit", by: 1 }]);
    });
});
