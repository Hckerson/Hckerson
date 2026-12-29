import { describe, expect, it } from "vitest";
import {
    caseStudySlugs,
    findResumeEntry,
    postsSharingDomains,
    readCaseStudyPage,
    readWorkIndex,
} from "@/lib/content/work";
import type { PostMeta } from "@/lib/types/content";

const post = (slug: string, topics: PostMeta["topics"]): PostMeta => ({
    slug,
    title: slug,
    summary: slug,
    topics,
    publishedAt: "2026-12-01",
    draft: false,
});

describe("work loaders", () => {
    it("lists every published case study without bodies", () => {
        const index = readWorkIndex();
        expect(index.length).toBeGreaterThan(0);
        expect(index.map((study) => study.slug)).toEqual(caseStudySlugs());
        expect(index.every((study) => study.readingMinutes > 0)).toBe(true);
    });

    it("fails the build with zero case studies", () => {
        expect(() => readWorkIndex({ rootDir: "/nonexistent" })).toThrow(
            /at least one/,
        );
    });

    it("matches every case study to its resume entry", () => {
        for (const slug of caseStudySlugs()) {
            expect(readCaseStudyPage(slug)?.resumeEntry).toBeDefined();
        }
        expect(findResumeEntry("Keyhold")?.kind).toBe("project");
        expect(findResumeEntry("Vouchmark")?.kind).toBe("experience");
        expect(findResumeEntry("Nobody")).toBeUndefined();
    });

    it("returns undefined for an unknown slug", () => {
        expect(readCaseStudyPage("no-such-study")).toBeUndefined();
    });

    it("excludes the study itself from its related studies", () => {
        const view = readCaseStudyPage("vouchmark");
        expect(view?.related.some((study) => study.slug === "vouchmark")).toBe(
            false,
        );
    });

    it("ranks posts by shared domains and drops unrelated ones", () => {
        const posts = [
            post("one", ["payments"]),
            post("none", ["education"]),
            post("two", ["payments", "security"]),
        ];
        expect(
            postsSharingDomains(["payments", "security"], posts).map(
                (item) => item.slug,
            ),
        ).toEqual(["two", "one"]);
    });
});
