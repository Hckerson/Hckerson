import { describe, expect, it } from "vitest";
import { FEED_ROUTE, SITE_DESCRIPTION, caseStudyRoute } from "@/lib/constants";
import {
    aboutMetadata,
    caseStudyMetadata,
    homeMetadata,
    noIndexMetadata,
    postMetadata,
    workMetadata,
} from "@/lib/site/metadata";
import { ROUTE_META } from "@/lib/site/constants";
import type { CaseStudyMeta, PostMeta } from "@/lib/types/content";

const study = {
    slug: "keyhold",
    name: "Keyhold",
    summary: "Escrow that releases once.",
} as CaseStudyMeta;

const post: PostMeta = {
    slug: "first",
    title: "First post",
    summary: "A summary",
    topics: ["payments"],
    publishedAt: "2026-12-01",
    updatedAt: "2026-12-10",
    draft: false,
};

describe("route metadata", () => {
    it("home uses the site description and the root canonical with no title override", () => {
        const meta = homeMetadata();
        expect(meta.title).toBeUndefined();
        expect(meta.description).toBe(SITE_DESCRIPTION);
        expect(meta.alternates?.canonical).toBe("/");
    });

    it("static routes take their copy from ROUTE_META and advertise the feed", () => {
        const meta = workMetadata();
        expect(meta.title).toBe(ROUTE_META.work.title);
        expect(meta.alternates?.types).toEqual({
            "application/rss+xml": [{ url: FEED_ROUTE, title: expect.any(String) }],
        });
        expect(aboutMetadata().openGraph).toMatchObject({ type: "profile" });
    });

    it("a case study is an article at its own canonical", () => {
        const meta = caseStudyMetadata(study);
        expect(meta.title).toBe("Keyhold");
        expect(meta.alternates?.canonical).toBe(caseStudyRoute("keyhold"));
        expect(meta.openGraph).toMatchObject({ type: "article", url: "/work/keyhold" });
    });

    it("a post carries its published and modified times", () => {
        expect(postMetadata(post).openGraph).toMatchObject({
            publishedTime: "2026-12-01",
            modifiedTime: "2026-12-10",
        });
    });

    it("error pages are noindex but followable", () => {
        expect(noIndexMetadata.robots).toEqual({ index: false, follow: true });
    });
});
