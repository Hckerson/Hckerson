import { describe, expect, it } from "vitest";
import { sitemapDates } from "@/lib/site/sitemap-dates";

const base = {
    availabilityUpdated: "2026-12-10",
    resumeSynced: "2026-12-18",
    aboutUpdated: "2026-12-05",
    postDates: [] as string[],
};

describe("sitemapDates", () => {
    it("dates Home by its newest source", () => {
        expect(sitemapDates(base)["/"]).toBe("2026-12-18");
        expect(sitemapDates({ ...base, postDates: ["2026-12-20"] })["/"]).toBe("2026-12-20");
    });

    it("leaves routes with no dated source undated", () => {
        const dates = sitemapDates({ ...base, aboutUpdated: undefined });
        expect(dates["/writing"]).toBeUndefined();
        expect(dates["/about"]).toBeUndefined();
        expect(dates["/work"]).toBeUndefined();
    });

    it("dates each route from its own source", () => {
        const dates = sitemapDates({ ...base, postDates: ["2026-11-01", "2026-12-02"] });
        expect(dates["/writing"]).toBe("2026-12-02");
        expect(dates["/resume"]).toBe("2026-12-18");
        expect(dates["/contact"]).toBe("2026-12-10");
    });
});
