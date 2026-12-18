import { describe, expect, it } from "vitest";
import {
    estimateReadingMinutes,
    parseFrontmatter,
    parseMarkdownToHast,
    parseSchemaOrThrow,
} from "@/lib/content/markdown";
import { postFrontmatterSchema } from "@/lib/validations/content";

describe("markdown parser", () => {
    it("splits YAML frontmatter from the markdown body", () => {
        const raw = [
            "---",
            "title: First Post",
            "draft: true",
            "---",
            "",
            "# Heading",
            "",
            "Body text.",
        ].join("\n");

        const { data, body } = parseFrontmatter(
            raw,
            "content/writing/first.md",
        );
        expect(data).toEqual({ title: "First Post", draft: true });
        expect(body).toBe("# Heading\n\nBody text.");
    });

    it("throws a file-scoped error when frontmatter is missing", () => {
        expect(() =>
            parseFrontmatter("# No frontmatter", "content/work/bad.md"),
        ).toThrow("content/work/bad.md");
    });

    it("names both the file and failing field when schema validation fails", () => {
        expect(() =>
            parseSchemaOrThrow(
                postFrontmatterSchema,
                { slug: "BAD SLUG" },
                "content/writing/bad.md",
            ),
        ).toThrow(/content\/writing\/bad\.md.*slug/);
    });

    it("assigns deterministic unique heading ids to HAST headings", () => {
        const parsed = parseMarkdownToHast(
            "## Decisions\n\nText.\n\n## Decisions\n\nMore text.",
        );

        expect(parsed.headings).toEqual([
            { id: "decisions", depth: 2, text: "Decisions" },
            { id: "decisions-2", depth: 2, text: "Decisions" },
        ]);
    });

    it("estimates reading time with a 1-minute minimum", () => {
        expect(estimateReadingMinutes("Short note.")).toBe(1);
        expect(estimateReadingMinutes("word ".repeat(450))).toBe(3);
    });
});
