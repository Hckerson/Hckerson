import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const SOURCE_DIRS = ["styles", "app", "components", "lib"];
const ALLOWED_CSS = ["styles/globals.css", "styles/tokens.css"];
const CSS_IMPORTERS = ["app/layout.tsx", "app/global-error.tsx"];
const GLOBALS_IMPORT = "@/styles/globals.css";
const CSS_IMPORT = /import\s+(?:[^"']+\s+from\s+)?["']([^"']+\.css)["']/g;

const filesIn = (dir: string, pattern: RegExp): string[] => {
    const absolute = join(ROOT, dir);
    if (!existsSync(absolute)) return [];
    return readdirSync(absolute, { recursive: true, encoding: "utf8" })
        .filter((file) => pattern.test(file))
        .map((file) => join(dir, file));
};

describe("CSS files", () => {
    it("keeps the globals and the tokens as the only CSS files", () => {
        const extra = SOURCE_DIRS.flatMap((dir) =>
            filesIn(dir, /\.css$/),
        ).filter((file) => !ALLOWED_CSS.includes(file));
        expect(extra).toEqual([]);
    });

    it("imports CSS only from the root documents, and only the globals", () => {
        const imports = ["app", "components", "lib"]
            .flatMap((dir) => filesIn(dir, /\.(ts|tsx)$/))
            .flatMap((file) =>
                [
                    ...readFileSync(join(ROOT, file), "utf8").matchAll(
                        CSS_IMPORT,
                    ),
                ].map(([, target]) => `${file} → ${target}`),
            )
            .filter(
                (entry) =>
                    !CSS_IMPORTERS.some(
                        (importer) =>
                            entry === `${importer} → ${GLOBALS_IMPORT}`,
                    ),
            );
        expect(imports).toEqual([]);
    });
});
