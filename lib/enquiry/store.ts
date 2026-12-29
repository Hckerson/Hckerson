import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { failOpen } from "@/lib/log/fail-open";
import { logServerEvent } from "@/lib/log/server-log";
import { countDaily } from "@/lib/metrics/counter";
import { ENQUIRY_LIMITS, ENQUIRY_STORE_KEYS } from "@/lib/site/constants";
import type { HeldSuspect } from "@/lib/types/enquiry";
import type { MetricKind } from "@/lib/types/metrics";
import { heldSuspectSchema } from "@/lib/validations/enquiry";

type StoreConfig = { url: string; token: string };

const SECONDS = 1000;
const DAY_KEY_LENGTH = 10;

const dayKey = (now: Date): string => now.toISOString().slice(0, DAY_KEY_LENGTH);

const parseItem = (item: unknown): unknown => {
    if (typeof item !== "string") return item;
    try {
        return JSON.parse(item);
    } catch {
        return undefined;
    }
};

export const parseHeld = (raw: readonly unknown[]): HeldSuspect[] =>
    raw.flatMap((item) => {
        const parsed = heldSuspectSchema.safeParse(parseItem(item));
        if (parsed.success) return [parsed.data];
        logServerEvent("enquiry.digest-unreadable-item");
        return [];
    });

export const createEnquiryStore = ({ url, token }: StoreConfig) => {
    const redis = new Redis({ url, token });
    const limiter = new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(
            ENQUIRY_LIMITS.rateLimitPerWindow,
            `${ENQUIRY_LIMITS.rateWindowMs} ms`,
        ),
        prefix: ENQUIRY_STORE_KEYS.rateLimitPrefix,
        analytics: false,
    });

    return {
        allowSubmission: (ipHash: string) =>
            failOpen("enquiry.store", "rate-limit", true, async () => (await limiter.limit(ipHash)).success),

        claimDuplicateMark: (fingerprint: string) =>
            failOpen("enquiry.store", "duplicate-claim", true, async () => {
                const result = await redis.set(
                    `${ENQUIRY_STORE_KEYS.duplicatePrefix}:${fingerprint}`,
                    "pending",
                    { nx: true, px: ENQUIRY_LIMITS.duplicateWindowMs },
                );
                return result === "OK";
            }),

        releaseDuplicateMark: (fingerprint: string) =>
            failOpen("enquiry.store", "duplicate-release", undefined, async () => {
                await redis.del(`${ENQUIRY_STORE_KEYS.duplicatePrefix}:${fingerprint}`);
            }),

        takeSuspectSlot: (now: Date) =>
            failOpen("enquiry.store", "suspect-slot", true, async () => {
                const key = `${ENQUIRY_STORE_KEYS.suspectCountPrefix}:${dayKey(now)}`;
                const count = await redis.incr(key);
                if (count === 1) await redis.expire(key, ENQUIRY_LIMITS.suspectRetentionMs / SECONDS);
                return count <= ENQUIRY_LIMITS.suspectDailyCap;
            }),

        holdSuspect: (held: HeldSuspect) =>
            failOpen("enquiry.store", "suspect-hold", false, async () => {
                await redis
                    .multi()
                    .zadd(ENQUIRY_STORE_KEYS.suspectQueue, {
                        score: Date.parse(held.receivedAt),
                        member: JSON.stringify(held),
                    })
                    .pexpire(ENQUIRY_STORE_KEYS.suspectQueue, ENQUIRY_LIMITS.suspectRetentionMs)
                    .exec();
                return true;
            }),

        claimDigestRun: (executionId: string) =>
            failOpen("enquiry.store", "digest-claim", true, async () => {
                const result = await redis.set(
                    `${ENQUIRY_STORE_KEYS.digestRunPrefix}:${executionId}`,
                    "1",
                    { nx: true, px: ENQUIRY_LIMITS.digestRunMarkMs },
                );
                return result === "OK";
            }),

        drainHeldSuspects: (now: Date) =>
            failOpen("enquiry.store", "suspect-drain", [] as HeldSuspect[], async () => {
                const [, raw] = await redis
                    .multi()
                    .zremrangebyscore(
                        ENQUIRY_STORE_KEYS.suspectQueue,
                        0,
                        now.getTime() - ENQUIRY_LIMITS.suspectRetentionMs,
                    )
                    .zrange<unknown[]>(ENQUIRY_STORE_KEYS.suspectQueue, 0, -1)
                    .del(ENQUIRY_STORE_KEYS.suspectQueue)
                    .exec<[number, unknown[], number]>();
                return parseHeld(raw);
            }),

        countMetric: async (kind: MetricKind, now: Date) => {
            await countDaily(redis, kind, now);
        },

        ping: () => failOpen("enquiry.store", "ping", false, async () => (await redis.ping()) === "PONG"),
    };
};

export type EnquiryStore = ReturnType<typeof createEnquiryStore>;
