import { afterEach, describe, expect, it, vi } from "vitest";
import { readContactPage } from "@/lib/content/contact-page";
import { verifyFormToken } from "@/lib/enquiry/token";
import { readResume } from "@/lib/resume/read-resume";
import { ENQUIRY_KINDS } from "@/lib/site/constants";

const SECRET = "t".repeat(32);

afterEach(() => {
    vi.unstubAllEnvs();
});

const stubEnquiryEnv = () => {
    vi.stubEnv("POSTMARK_SERVER_TOKEN", "pm");
    vi.stubEnv("ENQUIRY_TO_EMAIL", "owner@example.com");
    vi.stubEnv("ENQUIRY_FROM_EMAIL", "site@example.com");
    vi.stubEnv("ENQUIRY_TOKEN_SECRET", SECRET);
    vi.stubEnv("ENQUIRY_IP_SECRET", "i".repeat(32));
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://example.upstash.io");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "rt");
};

describe("readContactPage", () => {
    it("gives the direct route, the kinds of work and a token the action accepts", async () => {
        stubEnquiryEnv();
        const view = await readContactPage(1000);
        const resume = readResume();
        expect(view.email).toBe(resume.contact.email);
        expect(view.identity.name).toBe(resume.name);
        expect(view.kinds).toEqual(ENQUIRY_KINDS);
        expect(await verifyFormToken(SECRET, view.formToken, 5000)).toEqual({ valid: true, issuedAt: 1000 });
    });

    it("still renders with an empty token when the enquiry env is missing", async () => {
        vi.stubEnv("ENQUIRY_TOKEN_SECRET", "");
        const view = await readContactPage(1000);
        expect(view.formToken).toBe("");
        expect(view.email).toBe(readResume().contact.email);
    });
});
