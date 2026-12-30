import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import {
    publicResumeSchema,
    resumeMetaSchema,
} from "../../lib/validations/resume.ts";
import {
    TARGET_DATA,
    TARGET_META,
    TARGET_PDF,
    type SyncPaths,
    formatJson,
    resolveSources,
    sanitizeResumeSource,
    sha256,
} from "./sanitize.ts";

export {
    DEFAULT_SOURCE_JSON,
    DEFAULT_SOURCE_PDF,
    TARGET_DATA,
    TARGET_META,
    TARGET_PDF,
    sanitizeResumeSource,
} from "./sanitize.ts";

export type CheckResult = {
    ok: boolean;
    sourceChecked: boolean;
    issues: string[];
};

export const syncResume = async (paths: SyncPaths) => {
    const { jsonPath, pdfPath } = resolveSources(paths);

    if (!jsonPath || !pdfPath) {
        throw new Error(
            "Set RESUME_SOURCE_DIR (or both RESUME_SOURCE_JSON and RESUME_SOURCE_PDF)",
        );
    }
    if (!existsSync(jsonPath)) {
        throw new Error(`Resume JSON source not found at ${jsonPath}`);
    }
    if (!existsSync(pdfPath)) {
        throw new Error(`Resume web PDF source not found at ${pdfPath}`);
    }

    const dataTarget = join(paths.rootDir, TARGET_DATA);
    const metaTarget = join(paths.rootDir, TARGET_META);
    const pdfTarget = join(paths.rootDir, TARGET_PDF);

    const sanitized = sanitizeResumeSource(
        JSON.parse(readFileSync(jsonPath, "utf8")),
    );
    const dataText = await formatJson(dataTarget, sanitized);
    const pdfBuffer = readFileSync(pdfPath);

    const meta = resumeMetaSchema.parse({
        syncedAt: new Date().toISOString().slice(0, 10),
        pdfBytes: pdfBuffer.byteLength,
        pdfSha256: sha256(pdfBuffer),
        sourceSha256: sha256(dataText),
    });

    mkdirSync(dirname(dataTarget), { recursive: true });
    mkdirSync(dirname(pdfTarget), { recursive: true });

    writeFileSync(dataTarget, dataText);
    writeFileSync(metaTarget, await formatJson(metaTarget, meta));
    writeFileSync(pdfTarget, pdfBuffer);

    return { meta, dataTarget, metaTarget, pdfTarget };
};

export const checkResume = async (paths: SyncPaths): Promise<CheckResult> => {
    const issues: string[] = [];
    const dataTarget = join(paths.rootDir, TARGET_DATA);
    const metaTarget = join(paths.rootDir, TARGET_META);
    const pdfTarget = join(paths.rootDir, TARGET_PDF);

    for (const [label, filePath] of [
        [TARGET_DATA, dataTarget],
        [TARGET_META, metaTarget],
        [TARGET_PDF, pdfTarget],
    ] as const) {
        if (!existsSync(filePath)) {
            issues.push(`Missing ${label}; run pnpm resume:sync`);
        }
    }

    if (issues.length > 0) {
        return { ok: false, sourceChecked: false, issues };
    }

    const dataText = readFileSync(dataTarget, "utf8");
    if (!publicResumeSchema.safeParse(JSON.parse(dataText)).success) {
        issues.push(`${TARGET_DATA} failed schema validation`);
    }

    const parsedMeta = resumeMetaSchema.safeParse(
        JSON.parse(readFileSync(metaTarget, "utf8")),
    );
    if (!parsedMeta.success) {
        issues.push(`${TARGET_META} failed schema validation`);
    }

    const pdfBuffer = readFileSync(pdfTarget);

    if (parsedMeta.success) {
        if (parsedMeta.data.pdfBytes !== pdfBuffer.byteLength) {
            issues.push(
                `${TARGET_PDF} byte size disagrees with ${TARGET_META}`,
            );
        }
        if (parsedMeta.data.pdfSha256 !== sha256(pdfBuffer)) {
            issues.push(`${TARGET_PDF} hash disagrees with ${TARGET_META}`);
        }
        if (parsedMeta.data.sourceSha256 !== sha256(dataText)) {
            issues.push(`${TARGET_DATA} hash disagrees with ${TARGET_META}`);
        }
    }

    let sourceChecked = false;
    const { jsonPath, pdfPath } = resolveSources(paths);

    if (jsonPath && pdfPath && existsSync(jsonPath) && existsSync(pdfPath)) {
        sourceChecked = true;
        const expectedData = await formatJson(
            dataTarget,
            sanitizeResumeSource(JSON.parse(readFileSync(jsonPath, "utf8"))),
        );
        const expectedPdf = readFileSync(pdfPath);

        if (dataText !== expectedData) {
            issues.push(
                `${TARGET_DATA} drifted from ${jsonPath}; run pnpm resume:sync`,
            );
        }
        if (!pdfBuffer.equals(expectedPdf)) {
            issues.push(
                `${TARGET_PDF} drifted from ${pdfPath}; run pnpm resume:sync`,
            );
        }
    }

    return { ok: issues.length === 0, sourceChecked, issues };
};
