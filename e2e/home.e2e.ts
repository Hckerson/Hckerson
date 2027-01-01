import { HOME_ROUTE, RESUME_PDF_ROUTE, RESUME_ROUTE } from "@/lib/constants";
import { SITE_LABELS, SITE_NAV } from "@/lib/site/constants";
import { DARK_CLASS, THEME_STORAGE_KEY } from "@/lib/theme/constants";
import { expect, test } from "./fixtures";

const PERMANENT_REDIRECT = 308;
const LEGACY_REDIRECTS = [
    ["/cv", RESUME_ROUTE],
    ["/cv.pdf", RESUME_PDF_ROUTE],
] as const;

type DarkProbe = { darkSeen: boolean };

test.describe("Home with JavaScript off", () => {
    test.use({ javaScriptEnabled: false });

    test("renders its content, the skip link and real navigation links", async ({ page }) => {
        await page.goto(HOME_ROUTE);
        await expect(page.locator("main#main")).toBeVisible();
        await expect(page.getByRole("link", { name: SITE_LABELS.skipToContent })).toHaveAttribute("href", "#main");
        const nav = page.getByRole("navigation", { name: SITE_LABELS.siteNavName });
        for (const item of SITE_NAV) {
            await expect(nav.getByRole("link", { name: item.label, exact: true })).toHaveAttribute("href", item.href);
        }
    });
});

test.describe("E2E-12 theme at first paint", () => {
    test("a first visit paints dark before any script beyond the head runs", async ({ page }) => {
        await page.goto(HOME_ROUTE, { waitUntil: "domcontentloaded" });
        await expect(page.locator("html")).toHaveClass(new RegExp(`\\b${DARK_CLASS}\\b`));
    });

    test("a chosen light theme survives a reload with no dark frame", async ({ page }) => {
        await page.goto(HOME_ROUTE);
        await page.getByRole("button", { name: SITE_LABELS.lightTheme }).press("Enter");
        await expect(page.locator("html")).not.toHaveClass(new RegExp(`\\b${DARK_CLASS}\\b`));
        expect(await page.evaluate((key) => localStorage.getItem(key), THEME_STORAGE_KEY)).toBe("light");

        await page.addInitScript((darkClass) => {
            const probe = window as unknown as DarkProbe;
            probe.darkSeen = false;
            const check = () => {
                if (document.documentElement?.classList.contains(darkClass)) probe.darkSeen = true;
            };
            new MutationObserver(check).observe(document, {
                attributes: true,
                attributeFilter: ["class"],
                childList: true,
                subtree: true,
            });
        }, DARK_CLASS);
        await page.reload();
        await expect(page.locator("main#main")).toBeVisible();
        expect(await page.evaluate(() => (window as unknown as DarkProbe).darkSeen)).toBe(false);
        await expect(page.locator("html")).not.toHaveClass(new RegExp(`\\b${DARK_CLASS}\\b`));
    });
});

test.describe("E2E-9 legacy resume redirects", () => {
    for (const [from, to] of LEGACY_REDIRECTS) {
        test(`${from} redirects permanently to ${to}`, async ({ request }) => {
            const response = await request.get(from, { maxRedirects: 0 });
            expect(response.status()).toBe(PERMANENT_REDIRECT);
            expect(response.headers()["location"]).toBe(to);
        });
    }
});
