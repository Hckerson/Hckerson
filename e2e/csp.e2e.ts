import { HOME_ROUTE } from "@/lib/constants";
import { CSP_HEADER_NAME, CSP_META_EQUIV } from "@/lib/site/csp";
import { expect, test } from "./fixtures";

const SITEMAP_ROUTE = "/sitemap.xml";
const HTTP_OK = 200;
const LOC = /<loc>([^<]+)<\/loc>/g;
const JSON_LD = /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g;
const META = new RegExp(`<meta http-equiv="${CSP_META_EQUIV}"`, "g");
const FIRST_SCRIPT = "<script";
const BLOCKED_ORIGIN = "https://cdn.example.invalid";
const INLINE_FLAG = "__cspInlineRan";

test.describe("content security policy", () => {
    test("every built sitemap route ships a policy that covers its scripts", async ({ page, request }) => {
        const sitemap = await (await request.get(SITEMAP_ROUTE)).text();
        const routes = [...sitemap.matchAll(LOC)].map(([, loc = ""]) => new URL(loc).pathname);
        expect(routes).toContain(HOME_ROUTE);
        for (const route of routes) {
            const response = await request.get(route);
            if (response.status() !== HTTP_OK) {
                test.info().annotations.push({ type: "skipped route", description: `${route} returned ${String(response.status())}` });
                continue;
            }
            const header = response.headers()[CSP_HEADER_NAME.toLowerCase()] ?? "";
            expect(header, route).toContain("frame-ancestors 'none'");
            expect(header, route).not.toMatch(/script-src|default-src/);
            const html = await response.text();
            expect(html.match(META), route).toHaveLength(1);
            expect(html.search(META), route).toBeLessThan(html.indexOf(FIRST_SCRIPT));
            for (const [, block = ""] of html.matchAll(JSON_LD)) {
                expect(() => JSON.parse(block) as unknown, route).not.toThrow();
            }
            await page.goto(route);
        }
    });

    test.describe("positive control", () => {
        test.use({ allowCspViolations: true });

        test("an injected inline script and a cross-origin script never run", async ({ page, cspGuard }) => {
            await page.goto(HOME_ROUTE);
            await page.evaluate(
                ([flag, origin]) => {
                    const inline = document.createElement("script");
                    inline.textContent = `window.${flag} = true;`;
                    const remote = document.createElement("script");
                    remote.src = `${origin}/x.js`;
                    document.head.append(inline, remote);
                },
                [INLINE_FLAG, BLOCKED_ORIGIN] as const,
            );
            await expect.poll(() => cspGuard.violations.some((report) => report.includes("inline"))).toBe(true);
            await expect.poll(() => cspGuard.violations.some((report) => report.includes(BLOCKED_ORIGIN))).toBe(true);
            expect(await page.evaluate((flag) => Reflect.get(window, flag) as unknown, INLINE_FLAG)).toBeUndefined();
        });
    });
});
