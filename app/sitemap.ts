import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";
import { SITE_NAV } from "@/lib/site/constants";

export default function sitemap(): MetadataRoute.Sitemap {
    const origin = SITE_URL.replace(/\/$/, "");

    return SITE_NAV.map(({ href, priority }) => ({
        url: `${origin}${href}`,
        priority,
    }));
}
