import "server-only";
import { Redis } from "@upstash/redis";
import { beaconRecorder } from "@/lib/metrics/beacon-recorder";
import { countDaily } from "@/lib/metrics/counter";
import { readMetricsEnv } from "@/lib/metrics/env";
import type { BeaconRecorder, MetricKind } from "@/lib/types/metrics";

export type MetricCounter = (kind: MetricKind, now: Date, cap?: number) => Promise<boolean>;

const createRedis = (): Redis | undefined => {
    const env = readMetricsEnv();
    if (!env) return undefined;
    return new Redis({ url: env.UPSTASH_REDIS_REST_URL, token: env.UPSTASH_REDIS_REST_TOKEN });
};

export const createMetricCounter = (): MetricCounter | undefined => {
    const redis = createRedis();
    if (!redis) return undefined;
    return (kind, now, cap) => countDaily(redis, kind, now, cap);
};

let sharedRecorder: BeaconRecorder | undefined;

export const createBeaconRecorder = (): BeaconRecorder | undefined => {
    if (sharedRecorder) return sharedRecorder;
    const redis = createRedis();
    if (!redis) return undefined;
    sharedRecorder = beaconRecorder(redis);
    return sharedRecorder;
};
