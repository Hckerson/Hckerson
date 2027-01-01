import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { auditCspMeta, findInlineScripts, injectCspMeta } from "./inline-scripts.ts";
import {
    APP_HTML_DIR,
    APP_PATHS_MANIFEST,
    PRERENDER_MANIFEST,
    appPathsManifestSchema,
    checkPrerender,
    expectedHtml,
    prerenderManifestSchema,
} from "./prerender-check.ts";

export const HTML_ROOTS = ["server", "output"] as const;

export type ApplyCspOptions = { distDir: string; preview: boolean };

export type ApplyCspResult = { files: string[]; scripts: number; issues: string[] };

const readJson = (path: string): unknown => JSON.parse(readFileSync(path, "utf8"));

export const listHtmlFiles = (distDir: string) =>
    HTML_ROOTS.map((root) => join(distDir, root))
        .filter((root) => existsSync(root))
        .flatMap((root) =>
            readdirSync(root, { recursive: true, withFileTypes: true })
                .filter((entry) => entry.isFile() && entry.name.endsWith(".html"))
                .map((entry) => join(entry.parentPath, entry.name)),
        )
        .sort();

const readManifests = (distDir: string, issues: string[]) => {
    const manifest = prerenderManifestSchema.safeParse(readJson(join(distDir, PRERENDER_MANIFEST)));
    const appPaths = appPathsManifestSchema.safeParse(readJson(join(distDir, APP_PATHS_MANIFEST)));
    if (!manifest.success) issues.push(`${PRERENDER_MANIFEST} layout changed: ${manifest.error.message}`);
    if (!appPaths.success) issues.push(`${APP_PATHS_MANIFEST} layout changed: ${appPaths.error.message}`);
    return manifest.success && appPaths.success ? { manifest: manifest.data, appPaths: appPaths.data } : null;
};

export const applyCsp = ({ distDir, preview }: ApplyCspOptions): ApplyCspResult => {
    const issues: string[] = [];
    const manifests = readManifests(distDir, issues);
    if (manifests) {
        issues.push(...checkPrerender(manifests.manifest, manifests.appPaths));
        for (const html of expectedHtml(manifests.manifest)) {
            if (!existsSync(join(distDir, APP_HTML_DIR, html))) issues.push(`${html}: prerendered page has no HTML file`);
        }
    }
    const files = listHtmlFiles(distDir);
    if (files.length === 0) issues.push(`no prerendered HTML found under ${distDir}`);
    let scripts = 0;
    for (const file of files) {
        try {
            const patched = injectCspMeta(readFileSync(file, "utf8"), preview);
            writeFileSync(file, patched);
            const written = readFileSync(file, "utf8");
            scripts += findInlineScripts(written).length;
            issues.push(...auditCspMeta(written).map((issue) => `${file}: ${issue}`));
        } catch (error) {
            issues.push(`${file}: ${error instanceof Error ? error.message : String(error)}`);
        }
    }
    return { files, scripts, issues };
};
