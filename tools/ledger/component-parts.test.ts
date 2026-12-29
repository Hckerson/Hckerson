import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { describe, expect, it } from "vitest";
import { LAYER_PARTS, PRIMITIVE_LAYER } from "./layer-parts.ts";

const SOURCES_PATH = "docs/component-sources.md";
const LAYERS_DIR = ".claude/skills/pagecraft/layers";
const NOT_A_PART = "—";

type Row = { file: string; layer: string; part: string };

const cells = (line: string) =>
    line
        .split("|")
        .slice(1, -1)
        .map((cell) => cell.trim());

const rows = (markdown: string): Row[] => {
    const lines = markdown.split("\n").filter((line) => line.startsWith("| "));
    const header = cells(lines[0] ?? "");
    const at = (name: string) => header.indexOf(name);
    return lines
        .slice(2)
        .map(cells)
        .map((row) => ({
            file: row[at("File")] ?? "",
            layer: row[at("Layer")] ?? "",
            part: row[at("Part")] ?? "",
        }));
};

const primitiveName = (file: string) =>
    basename(file.replace(/`/g, ""), ".tsx").replace(/-/g, " ");

const rowProblem = ({ file, layer, part }: Row) => {
    if (layer === NOT_A_PART && part === NOT_A_PART) return null;
    const number = Number(layer);
    if (number === PRIMITIVE_LAYER) {
        return part === primitiveName(file)
            ? null
            : `${file}: a layer-3 part is the primitive's own file name ("${primitiveName(file)}")`;
    }
    const parts = LAYER_PARTS[number];
    if (!parts) return `${file}: layer "${layer}" has no part list`;
    return parts.includes(part)
        ? null
        : `${file}: "${part}" is not a layer-${layer} part (${parts.join(", ")})`;
};

const partLine = (layer: number) => {
    const file = readdirSync(LAYERS_DIR).find((name) =>
        name.startsWith(`${String(layer).padStart(2, "0")}-`),
    );
    return file
        ? (readFileSync(join(LAYERS_DIR, file), "utf8").split("\n")[2] ?? "")
        : "";
};

describe("component sources record each part's layer and part", () => {
    it("names a known layer and part on every row", () => {
        const problems = existsSync(SOURCES_PATH)
            ? rows(readFileSync(SOURCES_PATH, "utf8"))
                  .map(rowProblem)
                  .filter(Boolean)
            : [];
        expect(problems).toEqual([]);
    });

    it("rejects a part landed under another layer's name", () => {
        expect(
            rowProblem({
                file: "`components/ui/tabs.tsx`",
                layer: "10",
                part: "tabs",
            }),
        ).toContain("not a layer-10 part");
        expect(
            rowProblem({
                file: "`components/ui/tabs.tsx`",
                layer: "3",
                part: "tabs",
            }),
        ).toBeNull();
    });

    it.skipIf(!existsSync(LAYERS_DIR))(
        "keeps every listed part in its layer file",
        () => {
            const missing = Object.entries(LAYER_PARTS).flatMap(
                ([layer, parts]) => {
                    const line = partLine(Number(layer)).toLowerCase();
                    return parts
                        .filter((part) => !line.includes(part))
                        .map((part) => `layer ${layer}: ${part}`);
                },
            );
            expect(missing).toEqual([]);
        },
    );
});
