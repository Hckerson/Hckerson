import "server-only";
import { failOpen } from "@/lib/log/fail-open";
import { ENQUIRY_STORE_KEYS, METRIC_LIMITS } from "@/lib/site/constants";
import type { CounterRedis, MetricKind } from "@/lib/types/metrics";

const DAY_KEY_LENGTH = 10;

export const metricKey = (kind: MetricKind, now: Date): string =>
    `${ENQUIRY_STORE_KEYS.metricPrefix}:${now.toISOString().slice(0, DAY_KEY_LENGTH)}:${kind}`;

export const countDaily = (
    redis: CounterRedis,
    kind: MetricKind,
    now: Date,
    cap?: number,
): Promise<boolean> =>
    failOpen("metrics", kind, false, async () => {
        const key = metricKey(kind, now);
        if (cap !== undefined && Number(await redis.get(key)) >= cap) return false;
        const count = await redis.incr(key);
        if (count === 1) await redis.pexpire(key, METRIC_LIMITS.retentionMs);
        return true;
    });
