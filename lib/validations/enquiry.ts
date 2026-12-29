import { z } from "zod";
import {
    ENQUIRY_ERRORS,
    ENQUIRY_KINDS,
    ENQUIRY_LIMITS,
    SUSPECT_REASONS,
} from "@/lib/site/constants";

const lowerCaseDomain = (address: string): string => {
    const at = address.lastIndexOf("@");
    return `${address.slice(0, at)}${address.slice(at).toLowerCase()}`;
};

export const enquirySchema = z.object({
    name: z
        .string({ error: ENQUIRY_ERRORS.name })
        .trim()
        .min(1, ENQUIRY_ERRORS.name)
        .max(ENQUIRY_LIMITS.nameMax, ENQUIRY_ERRORS.nameTooLong),
    email: z
        .string({ error: ENQUIRY_ERRORS.email })
        .trim()
        .max(ENQUIRY_LIMITS.emailMax, ENQUIRY_ERRORS.email)
        .pipe(z.email(ENQUIRY_ERRORS.email))
        .transform(lowerCaseDomain),
    kind: z.enum(ENQUIRY_KINDS, { error: ENQUIRY_ERRORS.kind }),
    message: z
        .string({ error: ENQUIRY_ERRORS.messageTooShort })
        .trim()
        .min(ENQUIRY_LIMITS.messageMin, ENQUIRY_ERRORS.messageTooShort)
        .max(ENQUIRY_LIMITS.messageMax, ENQUIRY_ERRORS.messageTooLong),
});

export const heldSuspectSchema = z.object({
    reference: z.string().min(1),
    receivedAt: z.iso.datetime(),
    reasons: z.array(z.enum(SUSPECT_REASONS)).min(1),
    enquiry: z.object({
        name: z.string(),
        email: z.string(),
        kind: z.enum(ENQUIRY_KINDS),
        message: z.string(),
    }),
});
