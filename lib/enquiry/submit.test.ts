import { describe, expect, it } from "vitest";
import { createFakeStore, type FakeStoreOptions } from "@/lib/enquiry/fake-store";
import { submitEnquiry } from "@/lib/enquiry/submit";
import { createFormToken } from "@/lib/enquiry/token";
import type { sendEmail } from "@/lib/email/send-email";
import { ENQUIRY_FIELDS, ENQUIRY_LIMITS } from "@/lib/site/constants";
import type { EnquiryEnv } from "@/lib/types/env";

const env: EnquiryEnv = {
    POSTMARK_SERVER_TOKEN: "pm",
    ENQUIRY_TO_EMAIL: "owner@example.com",
    ENQUIRY_FROM_EMAIL: "site@example.com",
    ENQUIRY_TOKEN_SECRET: "t".repeat(32),
    ENQUIRY_IP_SECRET: "i".repeat(32),
    UPSTASH_REDIS_REST_URL: "https://example.upstash.io",
    UPSTASH_REDIS_REST_TOKEN: "rt",
};

const NOW = new Date("2026-12-24T12:00:00.000Z");

const formOf = async (overrides: Record<string, string> = {}, issuedAt = NOW.getTime() - 60_000) => {
    const form = new FormData();
    const fields: Record<string, string> = {
        name: "Ada",
        email: "Ada@Example.COM",
        kind: "other",
        message: "I would like to talk about a role on our team.",
        [ENQUIRY_FIELDS.token]: await createFormToken(env.ENQUIRY_TOKEN_SECRET, issuedAt),
        ...overrides,
    };
    for (const [key, value] of Object.entries(fields)) form.set(key, value);
    return form;
};

const setup = (options: FakeStoreOptions = {}, ok = true) => {
    const fake = createFakeStore(options);
    const sent: Parameters<typeof sendEmail>[0][] = [];
    const send: typeof sendEmail = async (input) => {
        sent.push(input);
        return ok ? { ok: true, messageId: "m-1" } : { ok: false, status: 500, reason: "down" };
    };
    const deps = { env, store: fake.store, send, clientIp: "203.0.113.9", now: NOW, newReference: () => "ref-1" };
    return { ...fake, sent, deps };
};

describe("submitEnquiry", () => {
    it("delivers a clean enquiry and clears the form", async () => {
        const { deps, sent, metrics } = setup();
        const state = await submitEnquiry(await formOf(), deps);
        expect(state).toEqual({ status: "sent", values: {}, fieldErrors: {}, reference: "ref-1" });
        expect(sent).toHaveLength(1);
        expect(sent[0]?.replyTo).toBe("Ada@example.com");
        expect(sent[0]?.tag).toBe("enquiry");
        expect(metrics).toEqual(["enquiry-sent"]);
    });

    it("returns field errors and keeps the typed values", async () => {
        const { deps, sent } = setup();
        const state = await submitEnquiry(await formOf({ message: "short" }), deps);
        expect(state.status).toBe("field-error");
        expect(state.values.message).toBe("short");
        expect(Object.keys(state.fieldErrors)).toEqual(["message"]);
        expect(sent).toHaveLength(0);
    });

    it("stops a sender over the rate limit", async () => {
        const { deps, sent } = setup({ allow: false });
        expect((await submitEnquiry(await formOf(), deps)).status).toBe("rate-limited");
        expect(sent).toHaveLength(0);
    });

    it("sends a duplicate only once", async () => {
        const { deps, sent } = setup();
        await submitEnquiry(await formOf(), deps);
        const second = await submitEnquiry(await formOf(), deps);
        expect(second.status).toBe("sent");
        expect(sent).toHaveLength(1);
    });

    it("delivers a suspect labelled while under the daily cap", async () => {
        const { deps, sent } = setup();
        await submitEnquiry(await formOf({ [ENQUIRY_FIELDS.honeypot]: "spam" }), deps);
        expect(sent[0]?.tag).toBe("enquiry-suspect");
        expect(sent[0]?.textBody).toContain("honeypot");
    });

    it("holds a suspect for the digest once the cap is used", async () => {
        const { deps, sent, held } = setup({ suspectSlots: 0 });
        const state = await submitEnquiry(await formOf({}, NOW.getTime() - ENQUIRY_LIMITS.minFillMs + 1), deps);
        expect(state.status).toBe("sent");
        expect(sent).toHaveLength(0);
        expect(held[0]?.reasons).toEqual(["too-fast"]);
    });

    it("marks a missing token as suspect", async () => {
        const { deps, sent } = setup();
        await submitEnquiry(await formOf({ [ENQUIRY_FIELDS.token]: "" }), deps);
        expect(sent[0]?.textBody).toContain("bad-token");
    });

    it("releases the duplicate mark when delivery fails so a retry can go", async () => {
        const { deps, marks } = setup({}, false);
        const state = await submitEnquiry(await formOf(), deps);
        expect(state.status).toBe("delivery-failed");
        expect(state.values.name).toBe("Ada");
        expect(marks.size).toBe(0);
    });

    it("counts an enquiry that came from a case study", async () => {
        const { deps, metrics } = setup();
        await submitEnquiry(await formOf({ [ENQUIRY_FIELDS.fromCaseStudy]: "true" }), deps);
        expect(metrics).toEqual(["enquiry-sent", "enquiry-from-case-study"]);
    });
});
