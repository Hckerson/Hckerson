import { describe, expect, it } from "vitest";
import { beaconHashKey, beaconRecorder } from "@/lib/metrics/beacon-recorder";
import { BEACON_HASH } from "@/lib/metrics/constants";
import { METRIC_LIMITS } from "@/lib/site/constants";
import type { BeaconRedis } from "@/lib/types/metrics";

const NOW = new Date("2026-12-31T12:00:00.000Z");
const NEXT_DAY = new Date("2027-01-01T00:00:01.000Z");

const fakeRedis = (options: { failing?: boolean } = {}) => {
    const hashes = new Map<string, Map<string, number>>();
    const expiries = new Map<string, number>();
    const log = { reads: 0, pipelines: 0, commands: 0 };
    const hash = (key: string) => {
        const existing = hashes.get(key);
        if (existing) return existing;
        const created = new Map<string, number>();
        hashes.set(key, created);
        return created;
    };
    const redis: BeaconRedis = {
        hget: async (key, field) => {
            log.reads += 1;
            if (options.failing) throw new Error("down");
            return hashes.get(key)?.get(field) ?? null;
        },
        pipeline: () => {
            const queued: (() => void)[] = [];
            const pipeline = {
                hincrby: (key: string, field: string, by: number) => {
                    queued.push(() => hash(key).set(field, (hash(key).get(field) ?? 0) + by));
                    return pipeline;
                },
                pexpire: (key: string, milliseconds: number) => {
                    queued.push(() => expiries.set(key, milliseconds));
                    return pipeline;
                },
                exec: async () => {
                    log.pipelines += 1;
                    log.commands += queued.length;
                    queued.forEach((run) => run());
                    return [];
                },
            };
            return pipeline;
        },
    };
    return { redis, hashes, expiries, log };
};

const VISIT = [{ field: "visit", by: 1 }];

describe("beaconRecorder", () => {
    it("writes every increment and the budget count into one day hash in one pipeline", async () => {
        const fake = fakeRedis();
        const record = beaconRecorder(fake.redis, 10);
        expect(await record([...VISIT, { field: "LCP|/|2500", by: 1 }], NOW)).toBe("recorded");

        const key = beaconHashKey(NOW);
        expect(key).toBe("m:2026-12-31:beacon");
        expect(Object.fromEntries(fake.hashes.get(key) ?? [])).toEqual({
            [BEACON_HASH.budgetField]: 1,
            visit: 1,
            "LCP|/|2500": 1,
        });
        expect(fake.log.pipelines).toBe(1);
        expect(fake.expiries.get(key)).toBe(METRIC_LIMITS.retentionMs);
    });

    it("sets the retention only on the first write of the day", async () => {
        const fake = fakeRedis();
        const record = beaconRecorder(fake.redis, 10);
        await record(VISIT, NOW);
        await record(VISIT, NOW);
        expect(fake.log.commands).toBe(3 + 2);
    });

    it("checks the budget before spending and writes nothing once it is used up", async () => {
        const fake = fakeRedis();
        const record = beaconRecorder(fake.redis, 2);
        expect(await record(VISIT, NOW)).toBe("recorded");
        expect(await record(VISIT, NOW)).toBe("recorded");
        expect(await record(VISIT, NOW)).toBe("over-budget");
        expect(fake.hashes.get(beaconHashKey(NOW))?.get("visit")).toBe(2);
        expect(fake.log.pipelines).toBe(2);
    });

    it("stops reading the store for the rest of the day once over budget, and resumes the next day", async () => {
        const fake = fakeRedis();
        const record = beaconRecorder(fake.redis, 1);
        await record(VISIT, NOW);
        await record(VISIT, NOW);
        const readsWhenExhausted = fake.log.reads;
        expect(await record(VISIT, NOW)).toBe("over-budget");
        expect(fake.log.reads).toBe(readsWhenExhausted);
        expect(await record(VISIT, NEXT_DAY)).toBe("recorded");
    });

    it("fails open when the store errors", async () => {
        const fake = fakeRedis({ failing: true });
        expect(await beaconRecorder(fake.redis, 10)(VISIT, NOW)).toBe("failed");
        expect(fake.log.pipelines).toBe(0);
    });
});
