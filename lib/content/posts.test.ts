import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
    postNeighbours,
    readAllPosts,
    relatedCaseStudiesForPost,
} from "@/lib/content/posts";
import { readAllCaseStudies } from "@/lib/content/case-studies";

const tempDirs: string[] = [];

const makeTempDir = () => {
    const dir = mkdtempSync(join(tmpdir(), "hckerson-posts-"));
    tempDirs.push(dir);
    return dir;
};

afterEach(() => {
    while (tempDirs.length > 0) {
        const dir = tempDirs.pop();
        if (dir) rmSync(dir, { recursive: true, force: true });
    }
});

describe("posts loader", () => {
    it("returns an empty array cleanly when no posts exist (BR-9)", () => {
        expect(readAllPosts()).toEqual([]);
    });

    it("sorts published posts newest first, drops drafts, and computes neighbours", () => {
        const rootDir = makeTempDir();
        const dir = join(rootDir, "content/writing");
        mkdirSync(dir, { recursive: true });

        writeFileSync(
            join(dir, "older.md"),
            [
                "---",
                "slug: older",
                "title: Older Post",
                "summary: First note",
                "topics: [payments]",
                'publishedAt: "2026-11-01"',
                "draft: false",
                "---",
                "",
                "Body.",
            ].join("\n"),
        );
        writeFileSync(
            join(dir, "newer.md"),
            [
                "---",
                "slug: newer",
                "title: Newer Post",
                "summary: Second note",
                "topics: [identity, security]",
                'publishedAt: "2026-12-01"',
                "draft: false",
                "---",
                "",
                "Body.",
            ].join("\n"),
        );
        writeFileSync(
            join(dir, "wip.md"),
            [
                "---",
                "slug: wip",
                "title: Draft Post",
                "summary: Hidden",
                "topics: [testing-ci]",
                'publishedAt: "2026-12-15"',
                "draft: true",
                "---",
                "",
                "Body.",
            ].join("\n"),
        );

        const posts = readAllPosts({ rootDir });
        expect(posts.map((post) => post.slug)).toEqual(["newer", "older"]);

        expect(postNeighbours("newer", posts)).toEqual({
            newer: undefined,
            older: posts[1],
        });
        expect(postNeighbours("older", posts)).toEqual({
            newer: posts[0],
            older: undefined,
        });

        const studies = readAllCaseStudies({ includeDrafts: true });
        const [firstPost] = posts;
        if (!firstPost) throw new Error("expected at least one post");
        const related = relatedCaseStudiesForPost(firstPost, studies);
        expect(related[0]?.slug).toBe("tekcify");
    });
});
