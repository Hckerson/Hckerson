import { describe, expect, it } from "vitest";
import type { sendEmail } from "@/lib/email/send-email";
import { parseBeaconDay } from "@/lib/metrics/vital-histogram";
import { runVitalsDigest, type VitalsDigestStore } from "@/lib/metrics/vitals-digest";
import type { VitalsDigestEnv } from "@/lib/types/env";

const env = {
    POSTMARK_SERVER_TOKEN: "pm",
    ENQUIRY_TO_EMAIL: "owner@example.com",
    ENQUIRY_FROM_EMAIL: "site@example.com",
} as VitalsDigestEnv;

const NOW = new Date("2027-01-04T07:00:00.000Z");

const fakeStore = (hashes: Record<string, Record<string, unknown>>, options: { unreadable?: boolean } = {}) => {
    const claims = new Set<string>();
    const asked: string[][] = [];
    const store: VitalsDigestStore = {
        readDays: async (days) => {
            asked.push([...days]);
            return options.unreadable ? undefined : days.map((day) => parseBeaconDay(day, hashes[day]));
        },
        claimRun: async (id) => {
            if (claims.has(id)) return false;
            claims.add(id);
            return true;
        },
        releaseRun: async (id) => {
            claims.delete(id);
        },
    };
    return { store, claims, asked };
};

const sender = (ok: boolean) => {
    const sent: Parameters<typeof sendEmail>[0][] = [];
    const send: typeof sendEmail = async (input) => {
        sent.push(input);
        return ok ? { ok: true, messageId: "m" } : { ok: false, status: 500, reason: "down" };
    };
    return { sent, send };
};

const WEEK_DATA = { "2027-01-03": { beacons: 30, "LCP|/|2500": 25 }, "2026-12-27": { beacons: 2000 } };

describe("runVitalsDigest", () => {
    it("reads 14 day hashes, this week first", async () => {
        const { store, asked } = fakeStore({});
        await runVitalsDigest({ env, store, send: sender(true).send, executionId: "run-1", now: NOW });
        expect(asked[0]).toHaveLength(14);
        expect(asked[0]?.[0]).toBe("2026-12-28");
        expect(asked[0]?.[7]).toBe("2026-12-21");
    });

    it("sends nothing when both weeks have no beacons", async () => {
        const { store, claims } = fakeStore({});
        const { sent, send } = sender(true);
        const result = await runVitalsDigest({ env, store, send, executionId: "run-1", now: NOW });
        expect(result).toMatchObject({ empty: true, delivered: false });
        expect(sent).toHaveLength(0);
        expect(claims.size).toBe(0);
    });

    it("sends one digest tagged vitals-digest with counts only in the result", async () => {
        const { store } = fakeStore(WEEK_DATA);
        const { sent, send } = sender(true);
        const result = await runVitalsDigest({ env, store, send, executionId: "run-1", now: NOW });
        expect(result).toEqual({ readable: true, empty: false, skipped: false, delivered: true, beacons: 30, previousBeacons: 2000, rows: 1, cappedDays: 1 });
        expect(sent).toHaveLength(1);
        expect(sent[0]).toMatchObject({ tag: "vitals-digest", to: "owner@example.com", from: "site@example.com" });
        expect(sent[0]?.textBody).toContain("2026-12-27");
    });

    it("skips a repeat delivery of the same run", async () => {
        const { store } = fakeStore(WEEK_DATA);
        const { sent, send } = sender(true);
        await runVitalsDigest({ env, store, send, executionId: "run-1", now: NOW });
        const repeat = await runVitalsDigest({ env, store, send, executionId: "run-1", now: NOW });
        expect(repeat.skipped).toBe(true);
        expect(sent).toHaveLength(1);
    });

    it("releases the claim when the send fails so a retry can deliver", async () => {
        const { store, claims } = fakeStore(WEEK_DATA);
        const result = await runVitalsDigest({ env, store, send: sender(false).send, executionId: "run-1", now: NOW });
        expect(result.delivered).toBe(false);
        expect(claims.size).toBe(0);
    });

    it("sends nothing when the store cannot be read", async () => {
        const { store } = fakeStore(WEEK_DATA, { unreadable: true });
        const { sent, send } = sender(true);
        expect((await runVitalsDigest({ env, store, send, executionId: "run-1", now: NOW })).readable).toBe(false);
        expect(sent).toHaveLength(0);
    });
});
