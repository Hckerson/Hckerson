import { handleSchedule } from "@vercel/schedules";
import { sendEmail } from "@/lib/email/send-email";
import { logServerEvent } from "@/lib/log/server-log";
import { createVitalsDigestStore } from "@/lib/metrics/digest-store";
import { readVitalsDigestEnv } from "@/lib/metrics/env";
import { runVitalsDigest } from "@/lib/metrics/vitals-digest";
import { TELEMETRY_ATTRIBUTES, TELEMETRY_SPANS } from "@/lib/telemetry/constants";
import { withSpan } from "@/lib/telemetry/span";

export const POST = handleSchedule(async ({ executionId, scheduledAt }) => {
    const env = readVitalsDigestEnv();
    if (!env) throw new Error("vitals digest env invalid");

    const result = await withSpan(
        TELEMETRY_SPANS.vitalsDigest,
        { [TELEMETRY_ATTRIBUTES.digestExecution]: executionId },
        async (recorder) => {
            const outcome = await runVitalsDigest({
                env,
                store: createVitalsDigestStore({ url: env.UPSTASH_REDIS_REST_URL, token: env.UPSTASH_REDIS_REST_TOKEN }),
                send: sendEmail,
                executionId,
                now: new Date(),
            });
            recorder.set({
                [TELEMETRY_ATTRIBUTES.vitalsBeacons]: outcome.beacons,
                [TELEMETRY_ATTRIBUTES.vitalsPreviousBeacons]: outcome.previousBeacons,
                [TELEMETRY_ATTRIBUTES.vitalsRows]: outcome.rows,
                [TELEMETRY_ATTRIBUTES.vitalsCappedDays]: outcome.cappedDays,
                [TELEMETRY_ATTRIBUTES.vitalsEmpty]: outcome.empty,
                [TELEMETRY_ATTRIBUTES.digestSkipped]: outcome.skipped,
                [TELEMETRY_ATTRIBUTES.digestDelivered]: outcome.delivered,
            });
            return outcome;
        },
    );
    logServerEvent("vitals.digest-run", { executionId, scheduledAt: scheduledAt.toISOString(), ...result });
});
