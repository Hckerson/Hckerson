import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { parse as parseYaml } from "yaml";
import type { z } from "zod";
import { WORDS_PER_MINUTE } from "@/lib/content/constants";
import type {
    HastElement,
    HastRoot,
    MarkdownHeading,
    ParsedMarkdown,
} from "@/lib/types/content";
import { createSlugger } from "@/lib/utils/slug";

type HastChild = HastRoot["children"][number] | HastElement["children"][number];

const FRONTMATTER_BLOCK = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;
const HEADING_TAG = /^h([1-6])$/;

const textContent = (node: HastChild): string => {
    if (node.type === "text") return node.value;
    if ("children" in node) return node.children.map(textContent).join("");
    return "";
};

const annotateHeadings = (
    nodes: HastChild[],
    nextId: (text: string) => string,
    headings: MarkdownHeading[],
): void => {
    for (const node of nodes) {
        if (node.type !== "element") continue;

        const match = HEADING_TAG.exec(node.tagName);
        if (match) {
            const text = textContent(node).trim();
            const id = nextId(text);
            const element: HastElement = node;
            element.properties = { ...element.properties, id };
            headings.push({ id, depth: Number(match[1]), text });
        }

        if (node.children.length > 0) {
            annotateHeadings(node.children, nextId, headings);
        }
    }
};

export const parseFrontmatter = (
    raw: string,
    filename: string,
): { data: unknown; body: string } => {
    const match = FRONTMATTER_BLOCK.exec(raw);
    if (!match) {
        throw new Error(`${filename}: missing YAML frontmatter block`);
    }

    try {
        const [, frontmatter = "", body = ""] = match;
        return {
            data: parseYaml(frontmatter),
            body: body.trim(),
        };
    } catch (error) {
        const message =
            error instanceof Error ? error.message : "invalid YAML syntax";
        throw new Error(`${filename}: malformed frontmatter (${message})`);
    }
};

export const parseSchemaOrThrow = <T>(
    schema: z.ZodType<T>,
    data: unknown,
    filename: string,
): T => {
    const result = schema.safeParse(data);
    if (result.success) return result.data;

    const details = result.error.issues
        .map((issue) => `${issue.path.join(".") || "root"}: ${issue.message}`)
        .join("; ");

    throw new Error(`${filename}: invalid frontmatter (${details})`);
};

export const estimateReadingMinutes = (markdown: string): number => {
    const words = markdown.trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
};

export const parseMarkdownToHast = (markdown: string): ParsedMarkdown => {
    const processor = unified()
        .use(remarkParse)
        .use(remarkGfm)
        .use(remarkRehype);

    const hast = processor.runSync(processor.parse(markdown)) as HastRoot;
    const headings: MarkdownHeading[] = [];
    annotateHeadings(hast.children, createSlugger(), headings);

    return {
        hast,
        headings,
        readingMinutes: estimateReadingMinutes(markdown),
    };
};
