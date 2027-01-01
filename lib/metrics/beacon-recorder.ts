import "server-only";
import { failOpen } from "@/lib/log/fail-open";
import { BEACON_HASH } from "@/lib/metrics/constants";
import { beaconDayKey, utcDay } from "@/lib/metrics/digest-window";
import { METRIC_LIMITS } from "@/lib/site/constants";
import type { BeaconIncrement, BeaconOutcome, BeaconRecorder, BeaconRedis } from "@/lib/types/metrics";

const dayOf = utcDay;

export const beaconHashKey = (now: Date): string => beaconDayKey(dayOf(now));

const spentToday = (raw: unknown): number | undefined => {
    if (raw === null || raw === undefined) return undefined;
    const spent = Number(raw);
    return Number.isFinite(spent) ? spent : undefined;
};

const writeIncrements = async (
    redis: BeaconRedis,
    key: string,
    increments: BeaconIncrement[],
    firstOfDay: boolean,
): Promise<void> => {
    const pipeline = redis.pipeline();
    pipeline.hincrby(key, BEACON_HASH.budgetField, 1);
    for (const { field, by } of increments) pipeline.hincrby(key, field, by);
    if (firstOfDay) pipeline.pexpire(key, METRIC_LIMITS.retentionMs);
    await pipeline.exec();
};

export const beaconRecorder = (
    redis: BeaconRedis,
    budget: number = METRIC_LIMITS.beaconDailyCap,
): BeaconRecorder => {
    let exhaustedDay: string | undefined;

    return async (increments, now) => {
        const day = dayOf(now);
        if (exhaustedDay === day) return "over-budget";

        return failOpen<BeaconOutcome>("metrics", "beacon", "failed", async () => {
            const key = beaconHashKey(now);
            const spent = spentToday(await redis.hget(key, BEACON_HASH.budgetField));
            if (spent !== undefined && spent >= budget) {
                exhaustedDay = day;
                return "over-budget";
            }
            await writeIncrements(redis, key, increments, spent === undefined);
            return "recorded";
        });
    };
};
