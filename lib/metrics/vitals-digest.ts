import "server-only";
import type { sendEmail } from "@/lib/email/send-email";
import { logServerEvent } from "@/lib/log/server-log";
import { digestWeeks } from "@/lib/metrics/digest-window";
import { composeVitalsDigestEmail } from "@/lib/metrics/vitals-digest-email";
import { buildVitalsReport, isEmptyReport } from "@/lib/metrics/vital-summary";
import { METRIC_LIMITS, VITALS_DIGEST } from "@/lib/site/constants";
import type { VitalsDigestEnv } from "@/lib/types/env";
import type { BeaconDay } from "@/lib/types/metrics";

export type VitalsDigestStore = {
    readDays: (days: readonly string[]) => Promise<BeaconDay[] | undefined>;
    claimRun: (executionId: string) => Promise<boolean>;
    releaseRun: (executionId: string) => Promise<void>;
};

export type VitalsDigestDeps = {
    env: VitalsDigestEnv;
    store: VitalsDigestStore;
    send: typeof sendEmail;
    executionId: string;
    now: Date;
};

export type VitalsDigestResult = {
    readable: boolean;
    empty: boolean;
    skipped: boolean;
    delivered: boolean;
    beacons: number;
    previousBeacons: number;
    rows: number;
    cappedDays: number;
};

const NOTHING = { beacons: 0, previousBeacons: 0, rows: 0, cappedDays: 0 };

export const runVitalsDigest = async ({ env, store, send, executionId, now }: VitalsDigestDeps): Promise<VitalsDigestResult> => {
    const weeks = digestWeeks(now);
    const days = await store.readDays([...weeks.current, ...weeks.previous]);
    if (!days) {
        logServerEvent("vitals.digest-unreadable", { executionId });
        return { readable: false, empty: false, skipped: false, delivered: false, ...NOTHING };
    }

    const report = buildVitalsReport(
        days.slice(0, weeks.current.length),
        days.slice(weeks.current.length),
        METRIC_LIMITS.beaconDailyCap,
    );
    const counts = {
        beacons: report.current.beacons,
        previousBeacons: report.previous.beacons,
        rows: report.rows.length,
        cappedDays: report.current.cappedDays.length + report.previous.cappedDays.length,
    };
    if (isEmptyReport(report)) return { readable: true, empty: true, skipped: false, delivered: false, ...counts };

    if (!(await store.claimRun(executionId))) {
        logServerEvent("vitals.digest-repeat", { executionId });
        return { readable: true, empty: false, skipped: true, delivered: false, ...counts };
    }

    const result = await send({
        ...composeVitalsDigestEmail(report, env.ENQUIRY_TO_EMAIL),
        serverToken: env.POSTMARK_SERVER_TOKEN,
        from: env.ENQUIRY_FROM_EMAIL,
        to: env.ENQUIRY_TO_EMAIL,
        tag: VITALS_DIGEST.tag,
    });

    if (!result.ok) {
        await store.releaseRun(executionId);
        logServerEvent("vitals.digest-failed", { executionId, status: result.status, reason: result.reason });
        return { readable: true, empty: false, skipped: false, delivered: false, ...counts };
    }

    logServerEvent("vitals.digest-sent", { executionId, messageId: result.messageId, ...counts });
    return { readable: true, empty: false, skipped: false, delivered: true, ...counts };
};
