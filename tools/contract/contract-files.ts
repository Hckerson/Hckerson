import { readFileSync } from "node:fs";
import { format, resolveConfig } from "prettier";
import { z } from "zod";
import { routesFile, schemaSides, schemasFile } from "./generate-contract.ts";
import { openApiDocument } from "./openapi-document.ts";

export const OUTPUT_DIR = "lib/contract";

export const formatted = async (path: string, source: string): Promise<string> => {
    const options = await resolveConfig(path);

    return format(source, { ...options, filepath: path });
};

export const raw = (source: string) => z.json().parse(JSON.parse(readFileSync(source, "utf8")));

export const parsed = (source: string) => openApiDocument.parse(raw(source));

export const generate = async (source: string) => {
    const document = parsed(source);
    const schemas = document.components?.schemas ?? {};
    const files: [string, string][] = [];

    const outputs: [string, string][] = [
        [`${OUTPUT_DIR}/schemas.ts`, schemasFile(schemas, schemaSides(document))],
        [`${OUTPUT_DIR}/routes.ts`, routesFile(document.paths)],
    ];
    for (const [path, content] of outputs) {
        files.push([path, await formatted(path, content)]);
    }

    return {
        files,
        summary: `${Object.keys(schemas).length} schemas, ${Object.keys(document.paths).length} routes`,
    };
};

export const differingFiles = (files: [string, string][], read: (path: string) => string) =>
    files.filter(([path, output]) => read(path) !== output).map(([path]) => path);
