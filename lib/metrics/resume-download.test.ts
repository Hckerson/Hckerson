import { describe, expect, it } from "vitest";
import { isCountedDownload } from "@/lib/metrics/resume-download";

const BROWSER = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0 Safari/537.36";

const request = (init: { method?: string; range?: string; agent?: string } = {}) => {
    const headers = new Headers({ "user-agent": init.agent ?? BROWSER });
    if (init.range) headers.set("range", init.range);
    return new Request("https://example.com/resume.pdf", { method: init.method ?? "GET", headers });
};

describe("isCountedDownload", () => {
    it("counts a plain GET and a full-range GET", () => {
        expect(isCountedDownload(request())).toBe(true);
        expect(isCountedDownload(request({ range: "bytes=0-" }))).toBe(true);
    });

    it("skips partial ranges, HEAD requests and bots", () => {
        expect(isCountedDownload(request({ range: "bytes=65536-" }))).toBe(false);
        expect(isCountedDownload(request({ range: "bytes=0-1023" }))).toBe(false);
        expect(isCountedDownload(request({ method: "HEAD" }))).toBe(false);
        expect(isCountedDownload(request({ agent: "Twitterbot/1.0" }))).toBe(false);
    });
});
