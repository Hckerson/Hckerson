import { z } from "zod";
import {
    ARRANGEMENTS,
    AVAILABILITY_KINDS,
    AVAILABLE_NOW,
    CASE_STUDY_DOMAINS,
    CASE_STUDY_STATUSES,
    ENGAGEMENTS,
    ISO_DATE,
    OPEN_TO_ENQUIRIES,
    PARTIAL_ISO_DATE,
    POST_TOPICS,
    SLUG_PATTERN,
} from "@/lib/content/constants";

const partialDate = z
    .string()
    .regex(PARTIAL_ISO_DATE, "Use YYYY, YYYY-MM or YYYY-MM-DD");

const slug = z.string().regex(SLUG_PATTERN, "Use lowercase kebab-case");

export const availabilityEntrySchema = z
    .object({
        kind: z.enum(AVAILABILITY_KINDS),
        from: z.union([
            z.literal(AVAILABLE_NOW),
            z.literal(OPEN_TO_ENQUIRIES),
            partialDate,
        ]),
        until: partialDate.optional(),
        arrangement: z.array(z.enum(ARRANGEMENTS)).min(1),
        terms: z.string().trim().min(1).optional(),
    })
    .refine(
        (entry) =>
            !entry.until ||
            !PARTIAL_ISO_DATE.test(entry.from) ||
            entry.until >= entry.from,
        { path: ["until"], message: "until is before from" },
    );

export const availabilitySchema = z.object({
    openTo: z
        .array(availabilityEntrySchema)
        .refine(
            (entries) =>
                new Set(entries.map((entry) => entry.kind)).size ===
                entries.length,
            { message: "Each kind of work appears once" },
        ),
    updated: z.string().regex(ISO_DATE, "Use YYYY-MM-DD"),
});

export const evidenceLinkSchema = z.strictObject({
    label: z.string().trim().min(1),
    url: z.url(),
});

export const caseStudyFrontmatterSchema = z
    .strictObject({
        slug,
        order: z.number().int().positive(),
        name: z.string().trim().min(1),
        organisation: z.string().trim().min(1),
        role: z.string().trim().min(1),
        engagement: z.enum(ENGAGEMENTS),
        domains: z.array(z.enum(CASE_STUDY_DOMAINS)).min(1),
        status: z.enum(CASE_STUDY_STATUSES),
        period: z.string().trim().min(1),
        arrangement: z.string().trim().min(1),
        summary: z.string().trim().min(1),
        resumeKey: z.string().trim().min(1),
        evidence: z.array(evidenceLinkSchema).default([]),
        privateReason: z.string().trim().min(1).optional(),
        draft: z.boolean(),
    })
    .refine(
        (study) => study.evidence.length > 0 || Boolean(study.privateReason),
        {
            path: ["privateReason"],
            message:
                "Provide evidence links or a privateReason explaining why work is private",
        },
    );

export const postFrontmatterSchema = z.strictObject({
    slug,
    title: z.string().trim().min(1),
    summary: z.string().trim().min(1),
    topics: z.array(z.enum(POST_TOPICS)).min(1),
    publishedAt: z.string().regex(ISO_DATE, "Use YYYY-MM-DD"),
    updatedAt: z.string().regex(ISO_DATE, "Use YYYY-MM-DD").optional(),
    draft: z.boolean(),
});

export const aboutFrontmatterSchema = z.strictObject({
    title: z.string().trim().min(1),
    summary: z.string().trim().min(1),
    updatedAt: z.string().regex(ISO_DATE, "Use YYYY-MM-DD"),
    draft: z.boolean(),
});
