import { createHash } from "node:crypto";
import { join } from "node:path";
import { format, resolveConfig } from "prettier";
import { publicResumeSchema } from "../../lib/validations/resume.ts";

export const DEFAULT_SOURCE_JSON = "CV Builder/resume-data.json";
export const DEFAULT_SOURCE_PDF =
    "Master Resume/Aderibigbe-Emmanuel-Resume-Web.pdf";

export const TARGET_DATA = "lib/data/resume-data.json";
export const TARGET_META = "lib/data/resume-meta.json";
export const TARGET_PDF = "public/resume.pdf";

export type SyncPaths = {
    rootDir: string;
    sourceDir?: string | undefined;
    sourceJson?: string | undefined;
    sourcePdf?: string | undefined;
};

export const sha256 = (data: Buffer | string): string =>
    createHash("sha256").update(data).digest("hex");

export const formatJson = async (
    filepath: string,
    value: unknown,
): Promise<string> => {
    const options = await resolveConfig(filepath);
    return format(JSON.stringify(value), {
        ...options,
        filepath,
        parser: "json",
    });
};

export const resolveSources = ({
    sourceDir,
    sourceJson,
    sourcePdf,
}: Pick<SyncPaths, "sourceDir" | "sourceJson" | "sourcePdf">) => ({
    jsonPath:
        sourceJson ??
        (sourceDir ? join(sourceDir, DEFAULT_SOURCE_JSON) : undefined),
    pdfPath:
        sourcePdf ??
        (sourceDir ? join(sourceDir, DEFAULT_SOURCE_PDF) : undefined),
});

export const sanitizeResumeSource = (raw: unknown) => {
    if (!raw || typeof raw !== "object") {
        throw new Error("Resume source must be a JSON object");
    }

    const record = raw as Record<string, unknown>;
    const rawContact =
        record["contact"] && typeof record["contact"] === "object"
            ? (record["contact"] as Record<string, unknown>)
            : {};

    return publicResumeSchema.parse({
        name: record["name"],
        name_caps: record["name_caps"],
        title: record["title"],
        contact: {
            location: rawContact["location"],
            email: rawContact["email"],
            links: rawContact["links"],
        },
        education: record["education"],
        summary: record["summary"],
        experience: record["experience"],
        projects: record["projects"],
        skills_v00: record["skills_v00"],
        skills_v01: record["skills_v01"],
    });
};
