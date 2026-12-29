import "server-only";
import { Redis } from "@upstash/redis";
import { countDaily } from "@/lib/metrics/counter";
import { readMetricsEnv } from "@/lib/metrics/env";
import type { MetricKind } from "@/lib/types/metrics";

export type MetricCounter = (kind: MetricKind, now: Date, cap?: number) => Promise<boolean>;

export const createMetricCounter = (): MetricCounter | undefined => {
    const env = readMetricsEnv();
    if (!env) return undefined;
    const redis = new Redis({ url: env.UPSTASH_REDIS_REST_URL, token: env.UPSTASH_REDIS_REST_TOKEN });
    return (kind, now, cap) => countDaily(redis, kind, now, cap);
};
