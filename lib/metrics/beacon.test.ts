import { describe, expect, it } from "vitest";
import { handleBeacon } from "@/lib/metrics/beacon";
import type { MetricCounter } from "@/lib/metrics/store";
import { METRIC_LIMITS } from "@/lib/site/constants";

const SITE = "https://hckerson.example";
const BROWSER = "Mozilla/5.0 (Macintosh) AppleWebKit/605.1.15 Safari/605.1.15";
const NOW = new Date("2026-12-24T12:00:00.000Z");

const beacon = (body: string, headers: Record<string, string> = {}) =>
    new Request(`${SITE}/api/beacon`, {
        method: "POST",
        body,
        headers: { origin: SITE, "user-agent": BROWSER, ...headers },
    });

const counter = () => {
    const calls: { kind: string; cap: number | undefined }[] = [];
    const count: MetricCounter = async (kind, _now, cap) => {
        calls.push({ kind, cap });
        return true;
    };
    return { calls, count };
};

describe("handleBeacon", () => {
    it("counts a listed kind from the same origin under the daily cap", async () => {
        const { calls, count } = counter();
        const response = await handleBeacon(beacon('{"kind":"case-study-visit"}'), { count, siteUrl: SITE, now: NOW });
        expect(response.status).toBe(204);
        expect(calls).toEqual([{ kind: "case-study-visit", cap: METRIC_LIMITS.beaconDailyCap }]);
    });

    it("answers 204 and counts nothing for other origins, bots, unlisted kinds and bad bodies", async () => {
        const { calls, count } = counter();
        const deps = { count, siteUrl: SITE, now: NOW };
        const requests = [
            beacon('{"kind":"visit"}', { origin: "https://evil.example" }),
            beacon('{"kind":"visit"}', { "user-agent": "Googlebot/2.1" }),
            beacon('{"kind":"enquiry-sent"}'),
            beacon("not json"),
            beacon("x".repeat(METRIC_LIMITS.beaconBodyMax + 1)),
        ];
        for (const request of requests) expect((await handleBeacon(request, deps)).status).toBe(204);
        expect(calls).toHaveLength(0);
    });

    it("answers 204 when the store is not configured", async () => {
        const response = await handleBeacon(beacon('{"kind":"visit"}'), { count: undefined, siteUrl: SITE, now: NOW });
        expect(response.status).toBe(204);
    });
});
