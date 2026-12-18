import "server-only";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { CONTENT_PATHS } from "@/lib/content/constants";
import {
    parseFrontmatter,
    parseMarkdownToHast,
    parseSchemaOrThrow,
} from "@/lib/content/markdown";
import type { AboutDoc } from "@/lib/types/content";
import { aboutFrontmatterSchema } from "@/lib/validations/content";

export const readAbout = ({
    rootDir = process.cwd(),
    includeDrafts = false,
}: { rootDir?: string; includeDrafts?: boolean } = {}):
    AboutDoc | undefined => {
    const filePath = join(rootDir, CONTENT_PATHS.aboutFile);
    if (!existsSync(filePath)) return undefined;

    const raw = readFileSync(filePath, "utf8");
    const { data, body } = parseFrontmatter(raw, CONTENT_PATHS.aboutFile);
    const meta = parseSchemaOrThrow(
        aboutFrontmatterSchema,
        data,
        CONTENT_PATHS.aboutFile,
    );

    if (meta.draft && !includeDrafts) return undefined;

    return {
        ...meta,
        body,
        parsed: parseMarkdownToHast(body),
    };
};
