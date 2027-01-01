import { handleSchedule } from "@vercel/schedules";
import { runSuspectDigest } from "@/lib/enquiry/digest";
import { readEnquiryEnv } from "@/lib/enquiry/env";
import { createEnquiryStore } from "@/lib/enquiry/store";
import { sendEmail } from "@/lib/email/send-email";
import { logServerEvent } from "@/lib/log/server-log";
import { TELEMETRY_ATTRIBUTES, TELEMETRY_SPANS } from "@/lib/telemetry/constants";
import { withSpan } from "@/lib/telemetry/span";

export const POST = handleSchedule(async ({ executionId, scheduledAt }) => {
    const env = readEnquiryEnv();
    if (!env) throw new Error("enquiry env invalid");

    const result = await withSpan(
        TELEMETRY_SPANS.enquiryDigest,
        { [TELEMETRY_ATTRIBUTES.digestExecution]: executionId },
        async (recorder) => {
            const outcome = await runSuspectDigest({
                env,
                store: createEnquiryStore({ url: env.UPSTASH_REDIS_REST_URL, token: env.UPSTASH_REDIS_REST_TOKEN }),
                send: sendEmail,
                executionId,
                now: new Date(),
            });
            recorder.set({
                [TELEMETRY_ATTRIBUTES.digestStoreAlive]: outcome.alive,
                [TELEMETRY_ATTRIBUTES.digestHeld]: outcome.held,
                [TELEMETRY_ATTRIBUTES.digestDelivered]: outcome.delivered,
                [TELEMETRY_ATTRIBUTES.digestSkipped]: outcome.skipped,
            });
            return outcome;
        },
    );
    logServerEvent("enquiry.digest-run", { executionId, scheduledAt: scheduledAt.toISOString(), ...result });
});
