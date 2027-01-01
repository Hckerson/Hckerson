import "server-only";
import { Redis } from "@upstash/redis";
import { failOpen } from "@/lib/log/fail-open";
import { beaconDayKey } from "@/lib/metrics/digest-window";
import { parseBeaconDay } from "@/lib/metrics/vital-histogram";
import type { VitalsDigestStore } from "@/lib/metrics/vitals-digest";
import { ENQUIRY_STORE_KEYS, VITALS_DIGEST } from "@/lib/site/constants";
import type { BeaconDay } from "@/lib/types/metrics";

type StoreConfig = { url: string; token: string };

const SCOPE = "metrics.vitals-digest";

const runKey = (executionId: string): string => `${ENQUIRY_STORE_KEYS.vitalsDigestRunPrefix}:${executionId}`;

export const createVitalsDigestStore = ({ url, token }: StoreConfig): VitalsDigestStore => {
    const redis = new Redis({ url, token });

    return {
        readDays: (days) =>
            failOpen<BeaconDay[] | undefined>(SCOPE, "read-days", undefined, async () => {
                const pipeline = redis.pipeline();
                for (const day of days) pipeline.hgetall(beaconDayKey(day));
                const hashes = await pipeline.exec<(Record<string, unknown> | null)[]>();
                return days.map((day, index) => parseBeaconDay(day, hashes[index]));
            }),

        claimRun: (executionId) =>
            failOpen(SCOPE, "claim-run", true, async () => {
                const result = await redis.set(runKey(executionId), "1", { nx: true, px: VITALS_DIGEST.runMarkMs });
                return result === "OK";
            }),

        releaseRun: (executionId) =>
            failOpen(SCOPE, "release-run", undefined, async () => {
                await redis.del(runKey(executionId));
            }),
    };
};
