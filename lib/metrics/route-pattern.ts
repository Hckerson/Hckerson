import { SLUG_PATTERN } from "@/lib/content/constants";
import { DYNAMIC_ROUTE_PATTERNS, SLUG_PLACEHOLDER } from "@/lib/metrics/constants";
import { SITE_NAV } from "@/lib/site/constants";

const STATIC_ROUTES: ReadonlySet<string> = new Set(SITE_NAV.map(({ href }) => href));

const TRAILING_SLASHES = /\/+$/;

const normalize = (path: string): string => path.replace(TRAILING_SLASHES, "") || "/";

const matchDynamic = (path: string): string | undefined =>
    DYNAMIC_ROUTE_PATTERNS.find((pattern) => {
        const prefix = pattern.slice(0, -SLUG_PLACEHOLDER.length);
        if (!path.startsWith(prefix)) return false;
        return SLUG_PATTERN.test(path.slice(prefix.length));
    });

export const toRoutePattern = (path: string): string | undefined => {
    const normalized = normalize(path);
    if (STATIC_ROUTES.has(normalized)) return normalized;
    return matchDynamic(normalized);
};
