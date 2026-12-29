import "server-only";
import { FEED_ROUTE, SITE_URL, postRoute } from "@/lib/constants";
import { readAllPosts } from "@/lib/content/posts";
import type { PostReadOptions } from "@/lib/content/posts";
import { FEED_COPY } from "@/lib/site/constants";
import { buildRssFeed } from "@/lib/utils/rss";

export const readWritingFeed = (options: PostReadOptions = {}): string => {
    const origin = SITE_URL.replace(/\/$/, "");

    return buildRssFeed({
        title: FEED_COPY.title,
        description: FEED_COPY.description,
        language: FEED_COPY.language,
        siteUrl: origin,
        feedUrl: `${origin}${FEED_ROUTE}`,
        items: readAllPosts(options).map((post) => ({
            title: post.title,
            link: `${origin}${postRoute(post.slug)}`,
            summary: post.summary,
            publishedAt: post.publishedAt,
            categories: post.topics,
        })),
    });
};
