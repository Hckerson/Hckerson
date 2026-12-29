import { describe, expect, it } from "vitest";
import { buildRssFeed, escapeXml, toRfc822 } from "@/lib/utils/rss";

const channel = {
    title: "Hckerson writing",
    description: "Notes & proofs",
    language: "en",
    siteUrl: "https://example.com",
    feedUrl: "https://example.com/writing/feed.xml",
    items: [],
};

describe("rss", () => {
    it("escapes every XML special character", () => {
        expect(escapeXml(`<a href="x">Tom & Jerry's</a>`)).toBe(
            "&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&apos;s&lt;/a&gt;",
        );
    });

    it("formats ISO dates as RFC 822 in UTC", () => {
        expect(toRfc822("2026-12-24")).toBe("Thu, 24 Dec 2026 00:00:00 GMT");
    });

    it("builds a valid empty channel with a self link and no build date", () => {
        const xml = buildRssFeed(channel);
        expect(xml).toContain("<title>Hckerson writing</title>");
        expect(xml).toContain("<description>Notes &amp; proofs</description>");
        expect(xml).toContain(
            '<atom:link href="https://example.com/writing/feed.xml" rel="self" type="application/rss+xml"/>',
        );
        expect(xml).not.toContain("<item>");
        expect(xml).not.toContain("lastBuildDate");
    });

    it("renders items in order with permalink guids, dates and categories", () => {
        const xml = buildRssFeed({
            ...channel,
            items: [
                {
                    title: "Newer <post>",
                    link: "https://example.com/writing/newer",
                    summary: "Second",
                    publishedAt: "2026-12-20",
                    categories: ["payments", "security"],
                },
                {
                    title: "Older",
                    link: "https://example.com/writing/older",
                    summary: "First",
                    publishedAt: "2026-11-01",
                    categories: ["identity"],
                },
            ],
        });

        expect(xml).toContain("<title>Newer &lt;post&gt;</title>");
        expect(xml).toContain(
            '<guid isPermaLink="true">https://example.com/writing/newer</guid>',
        );
        expect(xml).toContain(
            "<lastBuildDate>Sun, 20 Dec 2026 00:00:00 GMT</lastBuildDate>",
        );
        expect(xml).toContain("<category>payments</category><category>security</category>");
        expect(xml.indexOf("Newer")).toBeLessThan(xml.indexOf("Older"));
    });
});
