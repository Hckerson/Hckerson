import "server-only";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { CONTENT_PATHS } from "@/lib/content/constants";
import {
    parseFrontmatter,
    parseMarkdownToHast,
    parseSchemaOrThrow,
} from "@/lib/content/markdown";
import type { CaseStudy, CaseStudyMeta } from "@/lib/types/content";
import { caseStudyFrontmatterSchema } from "@/lib/validations/content";

export type ReadOptions = {
    rootDir?: string;
    includeDrafts?: boolean;
};

const MARKDOWN_EXT = /\.md$/;

export const readAllCaseStudies = ({
    rootDir = process.cwd(),
    includeDrafts = false,
}: ReadOptions = {}): CaseStudy[] => {
    const dir = join(rootDir, CONTENT_PATHS.workDir);
    if (!existsSync(dir)) return [];

    const files = readdirSync(dir)
        .filter((file) => MARKDOWN_EXT.test(file))
        .sort();

    const studies = files.map((file) => {
        const relative = `${CONTENT_PATHS.workDir}/${file}`;
        const raw = readFileSync(join(dir, file), "utf8");
        const { data, body } = parseFrontmatter(raw, relative);
        const meta = parseSchemaOrThrow(
            caseStudyFrontmatterSchema,
            data,
            relative,
        );

        return {
            ...meta,
            body,
            parsed: parseMarkdownToHast(body),
        };
    });

    const filtered = includeDrafts
        ? studies
        : studies.filter((study) => !study.draft);

    return filtered.sort((left, right) => left.order - right.order);
};

export const readCaseStudyBySlug = (
    slug: string,
    options: ReadOptions = {},
): CaseStudy | undefined =>
    readAllCaseStudies(options).find((study) => study.slug === slug);

export const relatedCaseStudies = <T extends CaseStudyMeta>(
    current: T,
    all: T[],
    limit = 3,
): T[] => {
    const domains = new Set(current.domains);

    return all
        .filter((candidate) => candidate.slug !== current.slug)
        .map((candidate) => ({
            candidate,
            shared: candidate.domains.filter((domain) => domains.has(domain))
                .length,
        }))
        .filter(({ shared }) => shared > 0)
        .sort(
            (left, right) =>
                right.shared - left.shared ||
                left.candidate.order - right.candidate.order,
        )
        .slice(0, limit)
        .map(({ candidate }) => candidate);
};
