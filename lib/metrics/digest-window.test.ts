import { describe, expect, it } from "vitest";
import { beaconHashKey } from "@/lib/metrics/beacon-recorder";
import { beaconDayKey, digestWeeks } from "@/lib/metrics/digest-window";

describe("digestWeeks", () => {
    it("takes the 7 full UTC days before the run, then the 7 before those", () => {
        const { current, previous } = digestWeeks(new Date("2027-01-04T07:00:00.000Z"));
        expect(current).toEqual(["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"]);
        expect(previous).toEqual(["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27"]);
    });

    it("never includes the run day, even just before midnight", () => {
        const { current } = digestWeeks(new Date("2027-01-04T23:59:59.999Z"));
        expect(current.at(-1)).toBe("2027-01-03");
    });
});

describe("beaconDayKey", () => {
    it("matches the key the beacon recorder writes", () => {
        expect(beaconDayKey("2026-12-31")).toBe(beaconHashKey(new Date("2026-12-31T12:00:00.000Z")));
    });
});
