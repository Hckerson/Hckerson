import type { MetadataRoute } from "next";
import { HOME_ROUTE, SITEMAP_ROUTE, SITE_URL } from "@/lib/constants";

export default function robots(): MetadataRoute.Robots {
    const origin = SITE_URL.replace(/\/$/, "");

    return {
        rules: {
            userAgent: "*",
            allow: HOME_ROUTE,
        },
        sitemap: `${origin}${SITEMAP_ROUTE}`,
    };
}
