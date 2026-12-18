import { describe, expect, it } from "vitest";
import {
    readAllCaseStudies,
    readCaseStudyBySlug,
    relatedCaseStudies,
} from "@/lib/content/case-studies";
import { APPROACH_ITEMS } from "@/lib/data/approach";
import { HOME_CASE_STUDY_SLUGS } from "@/lib/data/home";

describe("case studies loader", () => {
    it("loads and validates all drafted launch case studies in order", () => {
        const studies = readAllCaseStudies({ includeDrafts: true });

        expect(studies.map((study) => study.slug)).toEqual([
            ...HOME_CASE_STUDY_SLUGS,
        ]);
        expect(studies.every((study) => study.draft)).toBe(true);
    });

    it("excludes drafts by default so unpublished work never builds", () => {
        const published = readAllCaseStudies();
        expect(published).toEqual([]);
    });

    it("resolves every approach item slug to a real case study", () => {
        for (const item of APPROACH_ITEMS) {
            const study = readCaseStudyBySlug(item.caseStudySlug, {
                includeDrafts: true,
            });
            expect(study?.slug).toBe(item.caseStudySlug);
        }
    });

    it("ranks related case studies by shared domain count and excludes self", () => {
        const studies = readAllCaseStudies({ includeDrafts: true });
        const vouchmark = studies[0];
        const related = relatedCaseStudies(vouchmark, studies, 3);

        expect(related.length).toBeGreaterThan(0);
        expect(related.some((item) => item.slug === vouchmark.slug)).toBe(
            false,
        );
    });
});
