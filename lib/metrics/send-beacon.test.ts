import { afterEach, describe, expect, it, vi } from "vitest";
import { BEACON_ROUTE } from "@/lib/constants";
import { pathOfNavigation, sendBeaconPayload } from "@/lib/metrics/send-beacon";

const PAYLOAD = { kind: "visit", path: "/", views: 1 } as const;

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("pathOfNavigation", () => {
    it("keeps only the pathname of the navigation URL", () => {
        expect(pathOfNavigation("https://hckerson.example/work/x?ref=mail#top", "/")).toBe("/work/x");
    });

    it("falls back when the URL is missing or invalid", () => {
        expect(pathOfNavigation(undefined, "/about")).toBe("/about");
        expect(pathOfNavigation("not a url", "/about")).toBe("/about");
    });
});

describe("sendBeaconPayload", () => {
    it("sends the payload with sendBeacon when the browser queues it", () => {
        const sendBeacon = vi.fn(() => true);
        const fetch = vi.fn();
        vi.stubGlobal("navigator", { sendBeacon });
        vi.stubGlobal("fetch", fetch);
        sendBeaconPayload(PAYLOAD);
        expect(sendBeacon).toHaveBeenCalledWith(BEACON_ROUTE, JSON.stringify(PAYLOAD));
        expect(fetch).not.toHaveBeenCalled();
    });

    it("falls back to a keepalive fetch when sendBeacon refuses", () => {
        const fetch = vi.fn(async () => new Response(null));
        vi.stubGlobal("navigator", { sendBeacon: () => false });
        vi.stubGlobal("fetch", fetch);
        sendBeaconPayload(PAYLOAD);
        expect(fetch).toHaveBeenCalledWith(BEACON_ROUTE, { method: "POST", body: JSON.stringify(PAYLOAD), keepalive: true });
    });
});
