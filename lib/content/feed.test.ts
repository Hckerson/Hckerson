import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { readWritingFeed } from "@/lib/content/feed";
import { FEED_ROUTE, SITE_URL, postRoute } from "@/lib/constants";
import { FEED_COPY } from "@/lib/site/constants";

const tempDirs: string[] = [];

afterEach(() => {
    while (tempDirs.length > 0) {
        const dir = tempDirs.pop();
        if (dir) rmSync(dir, { recursive: true, force: true });
    }
});

const writePost = (dir: string, slug: string, draft: boolean) =>
    writeFileSync(
        join(dir, `${slug}.md`),
        [
            "---",
            `slug: ${slug}`,
            `title: Post ${slug}`,
            "summary: A summary",
            "topics:",
            "    - payments",
            "publishedAt: \"2026-12-01\"",
            `draft: ${draft}`,
            "---",
            "",
            "Body text.",
        ].join("\n"),
    );

describe("writing feed", () => {
    it("is a valid empty channel when there are no posts (BR-9)", () => {
        const xml = readWritingFeed();
        expect(xml).toContain(`<title>${FEED_COPY.title}</title>`);
        expect(xml).toContain(`${FEED_ROUTE}" rel="self"`);
        expect(xml).not.toContain("<item>");
    });

    it("lists published posts with absolute links and skips drafts", () => {
        const rootDir = mkdtempSync(join(tmpdir(), "hckerson-feed-"));
        tempDirs.push(rootDir);
        const dir = join(rootDir, "content/writing");
        mkdirSync(dir, { recursive: true });
        writePost(dir, "published", false);
        writePost(dir, "hidden", true);

        const xml = readWritingFeed({ rootDir });
        const origin = SITE_URL.replace(/\/$/, "");

        expect(xml).toContain(`<link>${origin}${postRoute("published")}</link>`);
        expect(xml).not.toContain("hidden");
    });
});
