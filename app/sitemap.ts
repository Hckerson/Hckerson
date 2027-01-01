import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";
import { readAbout } from "@/lib/content/about";
import { readAvailability } from "@/lib/content/availability";
import { readAllPosts } from "@/lib/content/posts";
import { readResumeMeta } from "@/lib/resume/read-resume";
import { SITE_NAV } from "@/lib/site/constants";
import { sitemapDates } from "@/lib/site/sitemap-dates";

export default function sitemap(): MetadataRoute.Sitemap {
    const origin = SITE_URL.replace(/\/$/, "");
    const dates = sitemapDates({
        availabilityUpdated: readAvailability().updated,
        resumeSynced: readResumeMeta().syncedAt,
        aboutUpdated: readAbout()?.updatedAt,
        postDates: readAllPosts().map((post) => post.updatedAt ?? post.publishedAt),
    });

    return SITE_NAV.map(({ href, priority }) => {
        const lastModified = dates[href];
        return {
            url: `${origin}${href}`,
            priority,
            ...(lastModified ? { lastModified } : {}),
        };
    });
}
