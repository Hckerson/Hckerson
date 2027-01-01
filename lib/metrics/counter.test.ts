import { describe, expect, it } from "vitest";
import { countDaily, metricKey } from "@/lib/metrics/counter";
import { METRIC_LIMITS } from "@/lib/site/constants";

const NOW = new Date("2026-12-24T12:00:00.000Z");

const fakeRedis = () => {
    const values = new Map<string, number>();
    const expiries = new Map<string, number>();
    return {
        values,
        expiries,
        incr: async (key: string) => {
            const next = (values.get(key) ?? 0) + 1;
            values.set(key, next);
            return next;
        },
        get: async (key: string) => values.get(key) ?? null,
        pexpire: async (key: string, ms: number) => {
            expiries.set(key, ms);
            return 1 as const;
        },
    };
};

describe("countDaily", () => {
    it("counts per day and kind and sets the retention once", async () => {
        const redis = fakeRedis();
        await countDaily(redis, "visit", NOW);
        await countDaily(redis, "visit", NOW);
        const key = metricKey("visit", NOW);
        expect(key).toBe("m:2026-12-24:visit");
        expect(redis.values.get(key)).toBe(2);
        expect(redis.expiries.get(key)).toBe(METRIC_LIMITS.retentionMs);
    });

    it("checks the daily cap before spending, so a capped call writes nothing", async () => {
        const redis = fakeRedis();
        const incr = redis.incr;
        let writes = 0;
        redis.incr = async (key: string) => {
            writes += 1;
            return incr(key);
        };
        expect(await countDaily(redis, "visit", NOW, 1)).toBe(true);
        expect(await countDaily(redis, "visit", NOW, 1)).toBe(false);
        expect(redis.values.get(metricKey("visit", NOW))).toBe(1);
        expect(writes).toBe(1);
    });

    it("fails open when the store errors", async () => {
        const failing = {
            incr: async () => {
                throw new Error("down");
            },
            get: async () => null,
            pexpire: async () => 1 as const,
        };
        expect(await countDaily(failing, "visit", NOW)).toBe(false);
    });
});
