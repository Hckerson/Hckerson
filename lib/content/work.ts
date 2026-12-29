import "server-only";
import {
    readAllCaseStudies,
    relatedCaseStudies,
} from "@/lib/content/case-studies";
import type { ReadOptions } from "@/lib/content/case-studies";
import { RELATED_LIMIT } from "@/lib/content/constants";
import { readAllPosts } from "@/lib/content/posts";
import { toCaseStudySummary, toPostSummary } from "@/lib/content/summaries";
import { readResume } from "@/lib/resume/read-resume";
import type { CaseStudySummary, PostMeta } from "@/lib/types/content";
import type { CaseStudyView, ResumeEntry } from "@/lib/types/pages";
import type { ResumeData } from "@/lib/types/resume";

export const readWorkIndex = (options: ReadOptions = {}): CaseStudySummary[] => {
    const studies = readAllCaseStudies(options);
    if (studies.length === 0) {
        throw new Error("The work index needs at least one published case study");
    }
    return studies.map(toCaseStudySummary);
};

export const caseStudySlugs = (options: ReadOptions = {}): string[] =>
    readAllCaseStudies(options).map((study) => study.slug);

export const findResumeEntry = (
    resumeKey: string,
    resume: ResumeData = readResume(),
): ResumeEntry | undefined => {
    const experience = resume.experience.find((entry) => entry.org === resumeKey);
    if (experience) return { kind: "experience", entry: experience };

    const project = resume.projects.find((entry) => entry.name === resumeKey);
    return project ? { kind: "project", entry: project } : undefined;
};

export const postsSharingDomains = <T extends PostMeta>(
    domains: readonly string[],
    posts: T[],
    limit = RELATED_LIMIT,
): T[] => {
    const wanted = new Set(domains);

    return posts
        .map((post) => ({
            post,
            shared: post.topics.filter((topic) => wanted.has(topic)).length,
        }))
        .filter(({ shared }) => shared > 0)
        .sort((left, right) => right.shared - left.shared)
        .slice(0, limit)
        .map(({ post }) => post);
};

export const readCaseStudyPage = (
    slug: string,
    options: ReadOptions = {},
): CaseStudyView | undefined => {
    const studies = readAllCaseStudies(options);
    const study = studies.find((candidate) => candidate.slug === slug);
    if (!study) return undefined;

    return {
        study,
        related: relatedCaseStudies(study, studies, RELATED_LIMIT).map(
            toCaseStudySummary,
        ),
        relatedPosts: postsSharingDomains(study.domains, readAllPosts(options)).map(
            toPostSummary,
        ),
        resumeEntry: findResumeEntry(study.resumeKey),
    };
};
