import "server-only";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { CONTENT_PATHS } from "@/lib/content/constants";
import {
    parseFrontmatter,
    parseMarkdownToHast,
    parseSchemaOrThrow,
} from "@/lib/content/markdown";
import type { CaseStudyMeta, Post, PostMeta } from "@/lib/types/content";
import { postFrontmatterSchema } from "@/lib/validations/content";

export type PostReadOptions = {
    rootDir?: string;
    includeDrafts?: boolean;
};

const MARKDOWN_EXT = /\.md$/;

export const readAllPosts = ({
    rootDir = process.cwd(),
    includeDrafts = false,
}: PostReadOptions = {}): Post[] => {
    const dir = join(rootDir, CONTENT_PATHS.writingDir);
    if (!existsSync(dir)) return [];

    const files = readdirSync(dir)
        .filter((file) => MARKDOWN_EXT.test(file))
        .sort();

    const posts = files.map((file) => {
        const relative = `${CONTENT_PATHS.writingDir}/${file}`;
        const raw = readFileSync(join(dir, file), "utf8");
        const { data, body } = parseFrontmatter(raw, relative);
        const meta = parseSchemaOrThrow(postFrontmatterSchema, data, relative);

        return {
            ...meta,
            body,
            parsed: parseMarkdownToHast(body),
        };
    });

    const filtered = includeDrafts
        ? posts
        : posts.filter((post) => !post.draft);

    return filtered.sort((left, right) =>
        right.publishedAt.localeCompare(left.publishedAt),
    );
};

export const readPostBySlug = (
    slug: string,
    options: PostReadOptions = {},
): Post | undefined => readAllPosts(options).find((post) => post.slug === slug);

export const postNeighbours = <T extends PostMeta>(
    slug: string,
    posts: T[],
): { newer?: T | undefined; older?: T | undefined } => {
    const index = posts.findIndex((post) => post.slug === slug);
    if (index === -1) return {};

    return {
        newer: index > 0 ? posts[index - 1] : undefined,
        older: index < posts.length - 1 ? posts[index + 1] : undefined,
    };
};

export const relatedCaseStudiesForPost = <T extends CaseStudyMeta>(
    post: PostMeta,
    studies: T[],
    limit = 3,
): T[] => {
    const topics = new Set<string>(post.topics);

    return studies
        .map((study) => ({
            study,
            shared: study.domains.filter((domain) => topics.has(domain)).length,
        }))
        .filter(({ shared }) => shared > 0)
        .sort(
            (left, right) =>
                right.shared - left.shared ||
                left.study.order - right.study.order,
        )
        .slice(0, limit)
        .map(({ study }) => study);
};
