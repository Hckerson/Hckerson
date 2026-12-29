"use server";

import { headers } from "next/headers";
import { readEnquiryEnv } from "@/lib/enquiry/env";
import { createEnquiryStore } from "@/lib/enquiry/store";
import { readValues, submitEnquiry } from "@/lib/enquiry/submit";
import { sendEmail } from "@/lib/email/send-email";
import { logServerEvent } from "@/lib/log/server-log";
import type { EnquiryState } from "@/lib/types/enquiry";

const UNKNOWN_IP = "unknown";

const clientIpFrom = (forwarded: string | null, realIp: string | null): string =>
    forwarded?.split(",")[0]?.trim() || realIp?.trim() || UNKNOWN_IP;

export const sendEnquiry = async (
    _previous: EnquiryState,
    form: FormData,
): Promise<EnquiryState> => {
    const env = readEnquiryEnv();
    if (!env) {
        logServerEvent("enquiry.env-missing");
        return { status: "delivery-failed", values: readValues(form), fieldErrors: {} };
    }

    const requestHeaders = await headers();
    return submitEnquiry(form, {
        env,
        store: createEnquiryStore({ url: env.UPSTASH_REDIS_REST_URL, token: env.UPSTASH_REDIS_REST_TOKEN }),
        send: sendEmail,
        clientIp: clientIpFrom(requestHeaders.get("x-forwarded-for"), requestHeaders.get("x-real-ip")),
        now: new Date(),
        newReference: () => crypto.randomUUID(),
    });
};
