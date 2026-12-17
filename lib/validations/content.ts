import { z } from "zod";
import {
    ARRANGEMENTS,
    AVAILABILITY_KINDS,
    AVAILABLE_NOW,
    ISO_DATE,
    OPEN_TO_ENQUIRIES,
    PARTIAL_ISO_DATE,
} from "@/lib/content/constants";

const partialDate = z
    .string()
    .regex(PARTIAL_ISO_DATE, "Use YYYY, YYYY-MM or YYYY-MM-DD");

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
