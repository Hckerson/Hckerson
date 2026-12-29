import type { z } from "zod";
import type {
    ENQUIRY_KINDS,
    ENQUIRY_STATUSES,
    SUSPECT_REASONS,
} from "@/lib/site/constants";
import type { enquirySchema } from "@/lib/validations/enquiry";

export type EnquiryKind = (typeof ENQUIRY_KINDS)[number];

export type EnquiryInput = z.input<typeof enquirySchema>;

export type Enquiry = z.output<typeof enquirySchema>;

export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export type EnquiryValues = Partial<Record<keyof EnquiryInput, string>>;

export type EnquiryState = {
    status: EnquiryStatus;
    values: EnquiryValues;
    fieldErrors: Record<string, string>;
    reference?: string;
};

export type SuspectReason = (typeof SUSPECT_REASONS)[number];

export type EnquiryEmail = {
    subject: string;
    textBody: string;
    replyTo: string;
};

export type HeldSuspect = {
    reference: string;
    receivedAt: string;
    reasons: SuspectReason[];
    enquiry: Enquiry;
};

export type VerifiedToken =
    | { valid: true; issuedAt: number }
    | { valid: false };

export type SendResult =
    | { ok: true; messageId: string }
    | { ok: false; status: number; reason: string };
