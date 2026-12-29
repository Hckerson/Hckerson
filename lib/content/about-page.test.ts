import { describe, expect, it } from "vitest";
import { readAboutPage } from "@/lib/content/about-page";
import { HEADSHOT } from "@/lib/site/constants";

describe("readAboutPage", () => {
    it("combines the about document with resume facts and the headshot", () => {
        const view = readAboutPage();
        expect(view.about.parsed.readingMinutes).toBeGreaterThan(0);
        expect(view.education.cgpa).toContain("4.55");
        expect(view.profiles.every((link) => link.key !== "portfolio")).toBe(
            true,
        );
        expect(view.headshot).toMatchObject(HEADSHOT);
        expect(view.headshot.alt.length).toBeGreaterThan(0);
    });

    it("fails the build when about.md is missing", () => {
        expect(() => readAboutPage({ rootDir: "/nonexistent" })).toThrow(
            /content\/about.md/,
        );
    });
});
