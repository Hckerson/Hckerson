import "server-only";
import { composeEnquiryEmail } from "@/lib/enquiry/compose";
import { hmac } from "@/lib/enquiry/crypto";
import type { EnquiryStore } from "@/lib/enquiry/store";
import { verifyFormToken } from "@/lib/enquiry/token";
import type { sendEmail } from "@/lib/email/send-email";
import { logServerEvent } from "@/lib/log/server-log";
import { ENQUIRY_FIELDS, ENQUIRY_LIMITS } from "@/lib/site/constants";
import type { EnquiryEnv } from "@/lib/types/env";
import type {
    EnquiryInput,
    EnquiryState,
    EnquiryValues,
    SuspectReason,
} from "@/lib/types/enquiry";
import { enquirySchema } from "@/lib/validations/enquiry";

export type SubmitDeps = {
    env: EnquiryEnv;
    store: EnquiryStore;
    send: typeof sendEmail;
    clientIp: string;
    now: Date;
    newReference: () => string;
};

const VALUE_KEYS = ["name", "email", "kind", "message"] as const satisfies readonly (keyof EnquiryInput)[];

export const readValues = (form: FormData): EnquiryValues =>
    Object.fromEntries(
        VALUE_KEYS.flatMap((key) => {
            const value = form.get(key);
            return typeof value === "string" ? [[key, value]] : [];
        }),
    );

const fieldErrorsOf = (issues: readonly { path: PropertyKey[]; message: string }[]) =>
    Object.fromEntries(
        issues.flatMap((issue) => {
            const [field] = issue.path;
            return typeof field === "string" ? [[field, issue.message]] : [];
        }),
    );

const suspectReasonsOf = async (
    form: FormData,
    secret: string,
    now: number,
): Promise<SuspectReason[]> => {
    const reasons: SuspectReason[] = [];
    const honeypot = form.get(ENQUIRY_FIELDS.honeypot);
    if (typeof honeypot === "string" && honeypot.trim() !== "") reasons.push("honeypot");

    const token = await verifyFormToken(secret, form.get(ENQUIRY_FIELDS.token), now);
    if (!token.valid) reasons.push("bad-token");
    else if (now - token.issuedAt < ENQUIRY_LIMITS.minFillMs) reasons.push("too-fast");

    return reasons;
};

export const submitEnquiry = async (
    form: FormData,
    { env, store, send, clientIp, now, newReference }: SubmitDeps,
): Promise<EnquiryState> => {
    const values = readValues(form);
    const parsed = enquirySchema.safeParse(values);
    if (!parsed.success) {
        return { status: "field-error", values, fieldErrors: fieldErrorsOf(parsed.error.issues) };
    }

    const enquiry = parsed.data;
    const reasons = await suspectReasonsOf(form, env.ENQUIRY_TOKEN_SECRET, now.getTime());
    const ipHash = await hmac(env.ENQUIRY_IP_SECRET, clientIp);

    if (!(await store.allowSubmission(ipHash))) {
        logServerEvent("enquiry.rate-limited", { ipHash });
        return { status: "rate-limited", values, fieldErrors: {} };
    }

    const reference = newReference();
    const fingerprint = await hmac(env.ENQUIRY_IP_SECRET, `${enquiry.email}\n${enquiry.message}`);
    if (!(await store.claimDuplicateMark(fingerprint))) {
        logServerEvent("enquiry.duplicate", { ipHash });
        return { status: "sent", values: {}, fieldErrors: {}, reference };
    }

    if (reasons.length > 0 && !(await store.takeSuspectSlot(now))) {
        const held = await store.holdSuspect({
            reference,
            receivedAt: now.toISOString(),
            reasons,
            enquiry,
        });
        if (held) {
            logServerEvent("enquiry.suspect-held", { reference, reasons });
            await store.countMetric("enquiry-suspect-held", now);
            return { status: "sent", values: {}, fieldErrors: {}, reference };
        }
    }

    const fromCaseStudy = form.get(ENQUIRY_FIELDS.fromCaseStudy) === "true";
    const email = composeEnquiryEmail(enquiry, {
        reference,
        fromCaseStudy,
        suspectReasons: reasons,
    });
    const result = await send({
        ...email,
        serverToken: env.POSTMARK_SERVER_TOKEN,
        from: env.ENQUIRY_FROM_EMAIL,
        to: env.ENQUIRY_TO_EMAIL,
        tag: reasons.length > 0 ? "enquiry-suspect" : "enquiry",
    });

    if (!result.ok) {
        await store.releaseDuplicateMark(fingerprint);
        logServerEvent("enquiry.delivery-failed", { reference, status: result.status, reason: result.reason });
        return { status: "delivery-failed", values, fieldErrors: {} };
    }

    await store.countMetric(reasons.length > 0 ? "enquiry-suspect-sent" : "enquiry-sent", now);
    if (fromCaseStudy) await store.countMetric("enquiry-from-case-study", now);
    logServerEvent("enquiry.sent", { reference, messageId: result.messageId, suspect: reasons.length > 0 });
    return { status: "sent", values: {}, fieldErrors: {}, reference };
};
