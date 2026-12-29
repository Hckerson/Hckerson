import { describe, expect, it } from "vitest";
import { composeDigestEmail, composeEnquiryEmail } from "@/lib/enquiry/compose";
import { ENQUIRY_EMAIL_COPY } from "@/lib/site/constants";
import type { Enquiry } from "@/lib/types/enquiry";

const enquiry: Enquiry = {
    name: "Ada",
    email: "ada@example.com",
    kind: "other",
    message: "I would like to talk about a role on our team.",
};

describe("composeEnquiryEmail", () => {
    it("builds a plain-text email that replies to the sender", () => {
        const email = composeEnquiryEmail(enquiry, { reference: "ref-1", fromCaseStudy: false, suspectReasons: [] });
        expect(email.replyTo).toBe("ada@example.com");
        expect(email.subject.startsWith(ENQUIRY_EMAIL_COPY.subjectPrefix)).toBe(true);
        expect(email.textBody).toContain("ref-1");
        expect(email.textBody).toContain(enquiry.message);
        expect(email.textBody).not.toContain(ENQUIRY_EMAIL_COPY.caseStudyLabel);
    });

    it("labels suspects and case-study arrivals", () => {
        const email = composeEnquiryEmail(enquiry, {
            reference: "ref-2",
            fromCaseStudy: true,
            suspectReasons: ["honeypot", "too-fast"],
        });
        expect(email.subject.startsWith(ENQUIRY_EMAIL_COPY.suspectLabel)).toBe(true);
        expect(email.textBody).toContain("honeypot, too-fast");
        expect(email.textBody).toContain(ENQUIRY_EMAIL_COPY.caseStudyLabel);
    });
});

describe("composeDigestEmail", () => {
    it("lists every held enquiry with its count in the subject", () => {
        const held = [
            { reference: "a", receivedAt: "2026-12-24T10:00:00.000Z", reasons: ["bad-token" as const], enquiry },
            { reference: "b", receivedAt: "2026-12-24T11:00:00.000Z", reasons: ["honeypot" as const], enquiry },
        ];
        const email = composeDigestEmail(held, "owner@example.com");
        expect(email.subject).toContain("(2)");
        expect(email.textBody).toContain("bad-token");
        expect(email.textBody).toContain("honeypot");
    });
});
