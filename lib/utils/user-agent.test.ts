import { describe, expect, it } from "vitest";
import { isBotUserAgent } from "@/lib/utils/user-agent";

describe("isBotUserAgent", () => {
    it("passes a real browser", () => {
        expect(isBotUserAgent("Mozilla/5.0 (Macintosh; Intel Mac OS X 14_6) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15")).toBe(false);
    });

    it("flags crawlers, unfurlers, scripts and empty agents", () => {
        for (const agent of ["Googlebot/2.1", "Slackbot-LinkExpanding 1.0", "facebookexternalhit/1.1", "WhatsApp/2.23", "curl/8.4.0", "HeadlessChrome/131", "", null]) {
            expect(isBotUserAgent(agent)).toBe(true);
        }
    });
});
