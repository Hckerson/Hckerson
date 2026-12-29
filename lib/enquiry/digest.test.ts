import { describe, expect, it } from "vitest";
import { runSuspectDigest } from "@/lib/enquiry/digest";
import { createFakeStore } from "@/lib/enquiry/fake-store";
import type { sendEmail } from "@/lib/email/send-email";
import type { EnquiryEnv } from "@/lib/types/env";

const env = {
    POSTMARK_SERVER_TOKEN: "pm",
    ENQUIRY_TO_EMAIL: "owner@example.com",
    ENQUIRY_FROM_EMAIL: "site@example.com",
} as EnquiryEnv;

const heldItem = {
    reference: "a",
    receivedAt: "2026-12-24T10:00:00.000Z",
    reasons: ["honeypot" as const],
    enquiry: { name: "Ada", email: "ada@example.com", kind: "other" as const, message: "Hello there, a role for you." },
};

const NOW = new Date("2026-12-25T07:00:00.000Z");

const sender = (ok: boolean) => {
    const sent: Parameters<typeof sendEmail>[0][] = [];
    const send: typeof sendEmail = async (input) => {
        sent.push(input);
        return ok ? { ok: true, messageId: "m" } : { ok: false, status: 500, reason: "down" };
    };
    return { sent, send };
};

describe("runSuspectDigest", () => {
    it("pings the store and sends nothing when the queue is empty", async () => {
        const { store } = createFakeStore();
        const { sent, send } = sender(true);
        expect(await runSuspectDigest({ env, store, send, executionId: "run-1", now: NOW })).toEqual({ alive: true, skipped: false, held: 0, delivered: false });
        expect(sent).toHaveLength(0);
    });

    it("sends held suspects in one digest and empties the queue", async () => {
        const { store, held } = createFakeStore();
        held.push(heldItem);
        const { sent, send } = sender(true);
        expect(await runSuspectDigest({ env, store, send, executionId: "run-1", now: NOW })).toEqual({ alive: true, skipped: false, held: 1, delivered: true });
        expect(sent[0]?.tag).toBe("enquiry-digest");
        expect(held).toHaveLength(0);
    });

    it("puts suspects back when the digest fails", async () => {
        const { store, held } = createFakeStore();
        held.push(heldItem);
        const { send } = sender(false);
        await runSuspectDigest({ env, store, send, executionId: "run-1", now: NOW });
        expect(held).toHaveLength(1);
    });

    it("skips a repeat delivery of the same run", async () => {
        const { store, held } = createFakeStore();
        const { sent, send } = sender(true);
        await runSuspectDigest({ env, store, send, executionId: "run-1", now: NOW });
        held.push(heldItem);
        const repeat = await runSuspectDigest({ env, store, send, executionId: "run-1", now: NOW });
        expect(repeat.skipped).toBe(true);
        expect(sent).toHaveLength(0);
        expect(held).toHaveLength(1);
    });
});
