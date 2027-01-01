import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { differingFiles, generate, OUTPUT_DIR, parsed } from "./contract-files.ts";

const folder = mkdtempSync(join(tmpdir(), "contract-files-"));
const source = join(folder, "openapi.json");
writeFileSync(
    source,
    JSON.stringify({
        paths: {},
        components: { schemas: { UserId: { type: "string", format: "uuid" } } },
    }),
);

afterAll(() => rmSync(folder, { recursive: true, force: true }));

describe("the contract files", () => {
    it("parses a backend's openapi.json into the checked document", () => {
        expect(Object.keys(parsed(source).components?.schemas ?? {})).toEqual(["UserId"]);
    });

    it("generates the schemas and routes files under the output folder, the same every run", async () => {
        const first = await generate(source);
        const second = await generate(source);
        expect(first.files.map(([path]) => path)).toEqual([`${OUTPUT_DIR}/schemas.ts`, `${OUTPUT_DIR}/routes.ts`]);
        expect(first.summary).toBe("1 schemas, 0 routes");
        expect(second.files).toEqual(first.files);
    });

    it("names only the files whose current text differs from the generated output", () => {
        const files: [string, string][] = [
            ["a.ts", "same"],
            ["b.ts", "new"],
        ];
        expect(differingFiles(files, (path) => (path === "a.ts" ? "same" : "old"))).toEqual(["b.ts"]);
        expect(differingFiles(files, (path) => (path === "a.ts" ? "same" : "new"))).toEqual([]);
    });
});
