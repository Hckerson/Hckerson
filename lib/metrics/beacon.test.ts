import { describe, expect, it } from "vitest";
import { handleBeacon } from "@/lib/metrics/beacon";
import { METRIC_LIMITS } from "@/lib/site/constants";
import type { BeaconIncrement, BeaconRecorder } from "@/lib/types/metrics";

const SITE = "https://hckerson.example";
const BROWSER = "Mozilla/5.0 (Macintosh) AppleWebKit/605.1.15 Safari/605.1.15";
const NOW = new Date("2026-12-24T12:00:00.000Z");

const beacon = (body: string, headers: Record<string, string> = {}) =>
    new Request(`${SITE}/api/beacon`, {
        method: "POST",
        body,
        headers: { origin: SITE, "user-agent": BROWSER, ...headers },
    });

const recorder = () => {
    const calls: BeaconIncrement[][] = [];
    const record: BeaconRecorder = async (increments) => {
        calls.push(increments);
        return "recorded";
    };
    return { calls, record };
};

describe("handleBeacon", () => {
    it("records a listed kind from the same origin", async () => {
        const { calls, record } = recorder();
        const response = await handleBeacon(beacon('{"kind":"case-study-visit"}'), { record, siteUrl: SITE, now: NOW });
        expect(response.status).toBe(204);
        expect(calls).toEqual([[{ field: "case-study-visit", by: 1 }]]);
    });

    it("records a batched page view with its bucketed vitals on the route pattern", async () => {
        const { calls, record } = recorder();
        const body = JSON.stringify({ kind: "visit", path: "/writing/first-post", views: 1, vitals: { INP: 120 } });
        await handleBeacon(beacon(body), { record, siteUrl: SITE, now: NOW });
        expect(calls).toEqual([
            [
                { field: "visit", by: 1 },
                { field: "INP|/writing/[slug]|150", by: 1 },
            ],
        ]);
    });

    it("answers 204 and records nothing for other origins, bots, unlisted kinds and bad bodies", async () => {
        const { calls, record } = recorder();
        const deps = { record, siteUrl: SITE, now: NOW };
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
        const response = await handleBeacon(beacon('{"kind":"visit"}'), { record: undefined, siteUrl: SITE, now: NOW });
        expect(response.status).toBe(204);
    });
});
