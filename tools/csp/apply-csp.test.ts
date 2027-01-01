import { linkSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { applyCsp } from "./apply-csp.ts";

const PAGE = '<html><head><meta charSet="utf-8"/><script>theme()</script></head><body><script>boot()</script></body></html>';
const ROUTE = { initialRevalidateSeconds: false, srcRoute: "/", dataRoute: "/index.rsc" };

const dirs: string[] = [];

const write = (root: string, path: string, body: string) => {
    mkdirSync(join(root, path, ".."), { recursive: true });
    writeFileSync(join(root, path), body);
};

const fakeBuild = (routes: Record<string, unknown> = { "/": ROUTE }) => {
    const dist = mkdtempSync(join(tmpdir(), "csp-"));
    dirs.push(dist);
    write(dist, "prerender-manifest.json", JSON.stringify({ version: 4, routes, dynamicRoutes: {} }));
    write(dist, "server/app-paths-manifest.json", JSON.stringify({ "/(site)/page": "app/(site)/page.js" }));
    write(dist, "server/app/index.html", PAGE);
    return dist;
};

afterEach(() => {
    for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe("applyCsp", () => {
    it("patches every HTML file, including the Vercel output staging, and reports no issue", () => {
        const dist = fakeBuild();
        write(dist, "output/static/index.html", PAGE);
        mkdirSync(join(dist, "output/functions"), { recursive: true });
        linkSync(join(dist, "server/app/index.html"), join(dist, "output/functions/index.prerender-fallback.html"));
        const result = applyCsp({ distDir: dist, preview: false });
        expect(result.issues).toEqual([]);
        expect(result.files).toHaveLength(3);
        for (const file of result.files) {
            expect(readFileSync(file, "utf8").match(/Content-Security-Policy/g)).toHaveLength(1);
        }
    });

    it("fails when no HTML is found", () => {
        const dist = fakeBuild({});
        rmSync(join(dist, "server/app/index.html"));
        expect(applyCsp({ distDir: dist, preview: false }).issues).toContain(`no prerendered HTML found under ${dist}`);
    });

    it("fails when a prerendered page has no HTML file", () => {
        const dist = fakeBuild();
        rmSync(join(dist, "server/app/index.html"));
        expect(applyCsp({ distDir: dist, preview: false }).issues).toContain("index.html: prerendered page has no HTML file");
    });

    it("fails when a page route is not static", () => {
        const dist = fakeBuild({ "/": { ...ROUTE, initialRevalidateSeconds: 30 } });
        expect(applyCsp({ distDir: dist, preview: false }).issues).toContain("/: revalidates, not static");
    });

    it("fails when the manifest layout changes", () => {
        const dist = fakeBuild();
        write(dist, "prerender-manifest.json", JSON.stringify({ version: 5, routes: {}, dynamicRoutes: {} }));
        expect(applyCsp({ distDir: dist, preview: false }).issues[0]).toMatch(/prerender-manifest\.json layout changed/);
    });

    it("fails a page with no meta charset", () => {
        const dist = fakeBuild();
        write(dist, "server/app/index.html", "<html><head><script>x()</script></head></html>");
        expect(applyCsp({ distDir: dist, preview: false }).issues.join()).toMatch(/no <meta charset>/);
    });
});
