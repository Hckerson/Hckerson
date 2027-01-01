import { z } from "zod";

export const PRERENDER_MANIFEST = "prerender-manifest.json";
export const APP_PATHS_MANIFEST = "server/app-paths-manifest.json";
export const APP_HTML_DIR = "server/app";

const revalidateSchema = z.union([z.literal(false), z.number()]);

export const prerenderManifestSchema = z.object({
    version: z.literal(4),
    routes: z.record(
        z.string(),
        z.object({
            initialRevalidateSeconds: revalidateSchema,
            srcRoute: z.string().nullable(),
            dataRoute: z.string().nullable(),
        }),
    ),
    dynamicRoutes: z.record(
        z.string(),
        z.object({ fallback: z.union([z.null(), z.boolean(), z.string()]) }),
    ),
});

export const appPathsManifestSchema = z.record(z.string(), z.string());

export type PrerenderManifest = z.infer<typeof prerenderManifestSchema>;
export type AppPathsManifest = z.infer<typeof appPathsManifestSchema>;

const PAGE_SUFFIX = "/page";
const HIDDEN_SEGMENT = /^(?:\(.*\)|@.*)$/;
const DYNAMIC_SEGMENT = /\[/;

export const toRoute = (appPath: string) => {
    const segments = appPath
        .slice(0, -PAGE_SUFFIX.length)
        .split("/")
        .filter((segment) => segment !== "" && !HIDDEN_SEGMENT.test(segment));
    return `/${segments.join("/")}`;
};

export const pageRoutes = (appPaths: AppPathsManifest) =>
    [...new Set(Object.keys(appPaths).filter((key) => key.endsWith(PAGE_SUFFIX)).map(toRoute))].sort();

export const htmlPathFor = (route: string) => (route === "/" ? "index.html" : `${route.slice(1)}.html`);

export const checkPrerender = (manifest: PrerenderManifest, appPaths: AppPathsManifest) => {
    const issues: string[] = [];
    for (const route of pageRoutes(appPaths)) {
        if (DYNAMIC_SEGMENT.test(route)) {
            const dynamic = manifest.dynamicRoutes[route];
            if (!dynamic) issues.push(`${route}: dynamic page is not prerendered`);
            else if (dynamic.fallback !== false) issues.push(`${route}: fallback is ${String(dynamic.fallback)}, not false`);
            continue;
        }
        const entry = manifest.routes[route];
        if (!entry) issues.push(`${route}: page is not prerendered`);
        else if (entry.initialRevalidateSeconds !== false) issues.push(`${route}: revalidates, not static`);
    }
    for (const [route, entry] of Object.entries(manifest.routes)) {
        if (entry.dataRoute !== null && entry.initialRevalidateSeconds !== false) {
            issues.push(`${route}: prerendered page revalidates`);
        }
    }
    return issues;
};

export const expectedHtml = (manifest: PrerenderManifest) =>
    Object.entries(manifest.routes)
        .filter(([, entry]) => entry.dataRoute !== null)
        .map(([route]) => htmlPathFor(route))
        .sort();
