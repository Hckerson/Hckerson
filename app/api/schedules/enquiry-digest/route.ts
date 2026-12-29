import { handleSchedule } from "@vercel/schedules";
import { runSuspectDigest } from "@/lib/enquiry/digest";
import { readEnquiryEnv } from "@/lib/enquiry/env";
import { createEnquiryStore } from "@/lib/enquiry/store";
import { sendEmail } from "@/lib/email/send-email";
import { logServerEvent } from "@/lib/log/server-log";

export const POST = handleSchedule(async ({ executionId, scheduledAt }) => {
    const env = readEnquiryEnv();
    if (!env) throw new Error("enquiry env invalid");

    const result = await runSuspectDigest({
        env,
        store: createEnquiryStore({ url: env.UPSTASH_REDIS_REST_URL, token: env.UPSTASH_REDIS_REST_TOKEN }),
        send: sendEmail,
        executionId,
        now: new Date(),
    });
    logServerEvent("enquiry.digest-run", { executionId, scheduledAt: scheduledAt.toISOString(), ...result });
});
