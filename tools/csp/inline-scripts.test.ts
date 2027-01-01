import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { buildHeaderCsp, buildMetaCsp, VERCEL_TOOLBAR_ORIGIN } from "../../lib/site/csp.ts";
import { auditCspMeta, findInlineScripts, hashScript, injectCspMeta } from "./inline-scripts.ts";

const THEME = "document.documentElement.classList.add('dark')";
const FLIGHT = 'self.__next_f.push([1,"a"])';
const PAGE = [
    '<!DOCTYPE html><html><head><meta charSet="utf-8"/><meta name="viewport" content="x"/>',
    '<script src="/_next/static/chunks/a.js" async=""></script>',
    `<script>${THEME}</script></head><body>`,
    '<script type="application/ld+json">{"@type":"Person"}</script>',
    `<script id="_R_">${FLIGHT}</script><script data-src="x">${FLIGHT}</script>`,
    "</body></html>",
].join("");

const sha = (body: string) => `'sha256-${createHash("sha256").update(body).digest("base64")}'`;

describe("findInlineScripts", () => {
    it("keeps executable inline scripts and skips external and JSON data blocks", () => {
        expect(findInlineScripts(PAGE)).toEqual([THEME, FLIGHT, FLIGHT]);
    });
});

describe("hashScript", () => {
    it("hashes the exact script text as a CSP sha256 source", () => {
        expect(hashScript(THEME)).toBe(sha(THEME));
    });
});

describe("injectCspMeta", () => {
    it("places one policy right after meta charset, before the first script, covering every inline script", () => {
        const out = injectCspMeta(PAGE, false);
        expect(out.indexOf("Content-Security-Policy")).toBeLessThan(out.indexOf("<script"));
        expect(out).toContain('<meta charSet="utf-8"/><meta http-equiv="Content-Security-Policy"');
        expect(out).toContain(sha(THEME));
        expect(out).toContain(sha(FLIGHT));
        expect(out).not.toContain(VERCEL_TOOLBAR_ORIGIN);
        expect(auditCspMeta(out)).toEqual([]);
    });

    it("is idempotent", () => {
        const once = injectCspMeta(PAGE, false);
        expect(injectCspMeta(once, false)).toBe(once);
    });

    it("adds the toolbar origin only on preview", () => {
        expect(injectCspMeta(PAGE, true)).toContain(VERCEL_TOOLBAR_ORIGIN);
    });

    it("fails without a meta charset", () => {
        expect(() => injectCspMeta("<html><head></head></html>", false)).toThrow(/charset/);
    });
});

describe("auditCspMeta", () => {
    it("flags a missing policy", () => {
        expect(auditCspMeta(PAGE)).toEqual(["expected one policy meta, found 0"]);
    });

    it("flags a script added after hashing", () => {
        const tampered = injectCspMeta(PAGE, false).replace("</body>", "<script>alert(1)</script></body>");
        expect(auditCspMeta(tampered)).toEqual(["1 inline script(s) not covered by a hash"]);
    });

    it("flags a policy placed after the first script", () => {
        const patched = injectCspMeta(PAGE, false);
        const meta = /<meta http-equiv[^>]*>/.exec(patched)?.[0] ?? "";
        const late = patched.replace(meta, "").replace("</head>", `${meta}</head>`);
        expect(auditCspMeta(late)).toContain("policy meta sits after the first <script>");
    });
});

describe("policies", () => {
    it("keeps script-src and default-src out of the header", () => {
        const header = buildHeaderCsp();
        expect(header).toBe("frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'");
        expect(header).not.toMatch(/script-src|default-src/);
    });

    it("never allows unsafe-inline or unsafe-eval for scripts", () => {
        const scriptSrc = buildMetaCsp([sha(THEME)], true).split("; ")[0];
        expect(scriptSrc).not.toMatch(/unsafe-inline|unsafe-eval/);
        expect(buildMetaCsp([], false)).toContain("style-src 'self' 'unsafe-inline'");
    });
});
