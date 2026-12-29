import { readWritingFeed } from "@/lib/content/feed";

export const dynamic = "force-static";

export function GET(): Response {
    return new Response(readWritingFeed(), {
        headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
    });
}
