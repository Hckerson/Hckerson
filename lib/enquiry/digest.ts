import "server-only";
import { composeDigestEmail } from "@/lib/enquiry/compose";
import type { EnquiryStore } from "@/lib/enquiry/store";
import type { sendEmail } from "@/lib/email/send-email";
import { logServerEvent } from "@/lib/log/server-log";
import type { EnquiryEnv } from "@/lib/types/env";

export type DigestDeps = {
    env: EnquiryEnv;
    store: EnquiryStore;
    send: typeof sendEmail;
    executionId: string;
    now: Date;
};

export type DigestResult = {
    alive: boolean;
    skipped: boolean;
    held: number;
    delivered: boolean;
};

export const runSuspectDigest = async ({
    env,
    store,
    send,
    executionId,
    now,
}: DigestDeps): Promise<DigestResult> => {
    const alive = await store.ping();
    if (!alive) logServerEvent("enquiry.store-unreachable", { executionId });

    if (!(await store.claimDigestRun(executionId))) {
        logServerEvent("enquiry.digest-repeat", { executionId });
        return { alive, skipped: true, held: 0, delivered: false };
    }

    const held = await store.drainHeldSuspects(now);
    if (held.length === 0) return { alive, skipped: false, held: 0, delivered: false };

    const result = await send({
        ...composeDigestEmail(held, env.ENQUIRY_TO_EMAIL),
        serverToken: env.POSTMARK_SERVER_TOKEN,
        from: env.ENQUIRY_FROM_EMAIL,
        to: env.ENQUIRY_TO_EMAIL,
        tag: "enquiry-digest",
    });

    if (!result.ok) {
        await Promise.all(held.map((item) => store.holdSuspect(item)));
        logServerEvent("enquiry.digest-failed", { executionId, held: held.length, status: result.status, reason: result.reason });
        return { alive, skipped: false, held: held.length, delivered: false };
    }

    logServerEvent("enquiry.digest-sent", { executionId, held: held.length, messageId: result.messageId });
    return { alive, skipped: false, held: held.length, delivered: true };
};
