import { describe, expect, it } from "vitest";
import { toRoutePattern } from "@/lib/metrics/route-pattern";
import { SITE_NAV } from "@/lib/site/constants";

describe("toRoutePattern", () => {
    it("keeps every sitemap route as its own pattern", () => {
        for (const { href } of SITE_NAV) expect(toRoutePattern(href)).toBe(href);
    });

    it("drops trailing slashes", () => {
        expect(toRoutePattern("/work/")).toBe("/work");
        expect(toRoutePattern("/")).toBe("/");
    });

    it("folds case study and post slugs into their patterns", () => {
        expect(toRoutePattern("/work/launch-platform")).toBe("/work/[slug]");
        expect(toRoutePattern("/writing/first-post")).toBe("/writing/[slug]");
    });

    it("rejects paths outside the allowlist, so a raw URL is never stored", () => {
        for (const path of ["/admin", "/work/a/b", "/work/Has Caps", "/writing/x?email=a@b.c", "https://evil.example/"]) {
            expect(toRoutePattern(path)).toBeUndefined();
        }
    });
});
