import { describe, expect, it } from "vitest";
import {
    appPathsManifestSchema,
    checkPrerender,
    expectedHtml,
    htmlPathFor,
    pageRoutes,
    prerenderManifestSchema,
    type PrerenderManifest,
} from "./prerender-check.ts";

const STATIC = { initialRevalidateSeconds: false as const, srcRoute: "/", dataRoute: "/index.rsc" };

const BUILT_MANIFEST = {
    version: 4,
    routes: {
        "/": { ...STATIC, routeType: "page", compute: "static" },
        "/_not-found": { ...STATIC, srcRoute: "/_not-found", dataRoute: "/_not-found.rsc" },
        "/robots.txt": { ...STATIC, srcRoute: "/robots.txt", dataRoute: null },
    },
    dynamicRoutes: {},
    notFoundRoutes: [],
    preview: { previewModeId: "x" },
};

const BUILT_APP_PATHS = {
    "/(site)/page": "app/(site)/page.js",
    "/_not-found/page": "app/_not-found/page.js",
    "/api/beacon/route": "app/api/beacon/route.js",
    "/robots.txt/route": "app/robots.txt/route.js",
};

const manifest = (overrides: Partial<PrerenderManifest>): PrerenderManifest => ({
    ...prerenderManifestSchema.parse(BUILT_MANIFEST),
    ...overrides,
});

describe("manifest layout (pinned to Next 16.5.1)", () => {
    it("parses the shape next build writes", () => {
        expect(prerenderManifestSchema.safeParse(BUILT_MANIFEST).success).toBe(true);
        expect(appPathsManifestSchema.safeParse(BUILT_APP_PATHS).success).toBe(true);
    });

    it("rejects a changed version or a missing field", () => {
        expect(prerenderManifestSchema.safeParse({ ...BUILT_MANIFEST, version: 5 }).success).toBe(false);
        expect(prerenderManifestSchema.safeParse({ version: 4, routes: {} }).success).toBe(false);
    });
});

describe("pageRoutes", () => {
    it("keeps pages only, drops route groups and slots", () => {
        expect(pageRoutes({ ...BUILT_APP_PATHS, "/(site)/work/[slug]/page": "x", "/@modal/about/page": "y" })).toEqual([
            "/",
            "/_not-found",
            "/about",
            "/work/[slug]",
        ]);
    });
});

describe("checkPrerender", () => {
    it("passes a fully static build", () => {
        expect(checkPrerender(manifest({}), BUILT_APP_PATHS)).toEqual([]);
    });

    it("fails a page that is not prerendered", () => {
        expect(checkPrerender(manifest({}), { ...BUILT_APP_PATHS, "/(site)/about/page": "x" })).toEqual([
            "/about: page is not prerendered",
        ]);
    });

    it("fails a page that revalidates", () => {
        const routes = { ...manifest({}).routes, "/": { ...STATIC, initialRevalidateSeconds: 60 } };
        expect(checkPrerender(manifest({ routes }), BUILT_APP_PATHS)).toEqual([
            "/: revalidates, not static",
            "/: prerendered page revalidates",
        ]);
    });

    it("fails a dynamic page that is missing or has a fallback other than false", () => {
        const appPaths = { ...BUILT_APP_PATHS, "/(site)/work/[slug]/page": "x" };
        expect(checkPrerender(manifest({}), appPaths)).toEqual(["/work/[slug]: dynamic page is not prerendered"]);
        const open = manifest({ dynamicRoutes: { "/work/[slug]": { fallback: null } } });
        expect(checkPrerender(open, appPaths)).toEqual(["/work/[slug]: fallback is null, not false"]);
        const closed = manifest({ dynamicRoutes: { "/work/[slug]": { fallback: false } } });
        expect(checkPrerender(closed, appPaths)).toEqual([]);
    });
});

describe("expectedHtml", () => {
    it("lists one HTML file per prerendered page, skipping route handlers", () => {
        expect(expectedHtml(manifest({}))).toEqual(["_not-found.html", "index.html"]);
        expect(htmlPathFor("/work/keyhold")).toBe("work/keyhold.html");
    });
});
