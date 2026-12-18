import { describe, expect, it } from "vitest";
import { readAvailability } from "@/lib/content/availability";
import { SITE_LABELS } from "@/lib/site/constants";

describe("readAvailability", () => {
    it("returns structured entries for the current availability record", () => {
        const view = readAvailability();
        expect(view.hasEntries).toBe(true);
        if (view.hasEntries) {
            expect(view.entries.length).toBeGreaterThan(0);
        }
    });

    it("falls back to Open to enquiries when openTo is empty", () => {
        const view = readAvailability({ openTo: [], updated: "2026-12-18" });
        expect(view).toEqual({
            hasEntries: false,
            fallback: SITE_LABELS.openToEnquiries,
            updated: "2026-12-18",
        });
    });
});
