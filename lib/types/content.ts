import type { toJsxRuntime } from "hast-util-to-jsx-runtime";
import type { z } from "zod";
import type {
    CASE_STUDY_DOMAINS,
    CASE_STUDY_STATUSES,
    ENGAGEMENTS,
} from "@/lib/content/constants";
import type {
    aboutFrontmatterSchema,
    caseStudyFrontmatterSchema,
    evidenceLinkSchema,
    postFrontmatterSchema,
} from "@/lib/validations/content";

export type CaseStudyDomain = (typeof CASE_STUDY_DOMAINS)[number];
export type CaseStudyEngagement = (typeof ENGAGEMENTS)[number];
export type CaseStudyStatus = (typeof CASE_STUDY_STATUSES)[number];

export type HastNode = Parameters<typeof toJsxRuntime>[0];
export type HastRoot = Extract<HastNode, { type: "root" }>;
export type HastElement = Extract<HastNode, { type: "element" }>;

export type EvidenceLink = z.infer<typeof evidenceLinkSchema>;
export type CaseStudyMeta = z.infer<typeof caseStudyFrontmatterSchema>;
export type PostMeta = z.infer<typeof postFrontmatterSchema>;
export type AboutMeta = z.infer<typeof aboutFrontmatterSchema>;

export type MarkdownHeading = {
    id: string;
    depth: number;
    text: string;
};

export type ParsedMarkdown = {
    hast: HastRoot;
    headings: MarkdownHeading[];
    readingMinutes: number;
};

export type CaseStudy = CaseStudyMeta & {
    body: string;
    parsed: ParsedMarkdown;
};

export type Post = PostMeta & {
    body: string;
    parsed: ParsedMarkdown;
};

export type AboutDoc = AboutMeta & {
    body: string;
    parsed: ParsedMarkdown;
};

export type ApproachItem = {
    id: string;
    statement: string;
    caseStudySlug: string;
};

export type CaseStudySummary = CaseStudyMeta & { readingMinutes: number };

export type PostSummary = PostMeta & { readingMinutes: number };
