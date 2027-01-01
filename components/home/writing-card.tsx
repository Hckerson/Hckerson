import Link from "next/link";
import { Panel } from "@/components/common/panel";
import { postRoute } from "@/lib/constants";
import { HOME_COPY } from "@/lib/home/constants";
import type { PostSummary } from "@/lib/types/content";

export function WritingCard({ posts }: { posts: PostSummary[] }) {
    return (
        <Panel title={HOME_COPY.writing} titleId="home-writing">
            <ul>
                {posts.map((post) => (
                    <li key={post.slug} className="border-b border-border-light py-3 last:border-b-0">
                        <Link href={postRoute(post.slug)} className="text-ui-base font-medium text-text hover:underline">
                            {post.title}
                        </Link>
                        <p className="text-ui-sm text-text-muted">{post.summary}</p>
                    </li>
                ))}
            </ul>
        </Panel>
    );
}
