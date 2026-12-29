import { describe, expect, it } from "vitest";
import { readHome } from "@/lib/content/home";
import { HOME_CASE_STUDY_SLUGS } from "@/lib/data/home";
import { readResume } from "@/lib/resume/read-resume";

describe("readHome", () => {
    it("returns identity, the owner's case studies in order, and availability", () => {
        const home = readHome();
        const resume = readResume();

        expect(home.identity).toEqual({ name: resume.name, title: resume.title });
        expect(home.caseStudies.map((study) => study.slug)).toEqual([
            ...HOME_CASE_STUDY_SLUGS,
        ]);
        expect(home.caseStudies.every((study) => !("body" in study))).toBe(true);
        expect(home.availability.updated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it("omits writing when there are no posts (BR-9)", () => {
        expect(readHome().latestPosts).toEqual([]);
    });

    it("fails the build when a picked case study is missing", () => {
        expect(() => readHome({ rootDir: "/nonexistent" })).toThrow(
            /Home case study "vouchmark"/,
        );
    });
});
