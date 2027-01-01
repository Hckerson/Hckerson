import { HOME_ROUTE } from "@/lib/constants";
import { THEME_STORAGE_KEY } from "@/lib/theme/constants";
import { auditPage, formatFindings } from "./a11y/engines";
import { expect, test } from "./fixtures";

const WIDTHS = [1440, 390];
const HEIGHT = 900;
const AUDITED_THEMES = ["dark", "light"];

for (const width of WIDTHS) {
    for (const theme of AUDITED_THEMES) {
        test(`Home at ${width}px in the ${theme} theme has no WCAG A or AA violation`, async ({ page }) => {
            await page.setViewportSize({ width, height: HEIGHT });
            await page.addInitScript(
                ([key, value]) => localStorage.setItem(key, value),
                [THEME_STORAGE_KEY, theme] as const,
            );
            await page.goto(HOME_ROUTE);
            await expect(page.locator("main#main")).toBeVisible();
            const findings = await auditPage(page);
            expect(findings, formatFindings(findings)).toEqual([]);
        });
    }
}
