import { defineConfig } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 3211);
const BASE_URL = `http://localhost:${PORT}`;
const IN_CI = Boolean(process.env.CI);
const SERVER_TIMEOUT_MS = 120_000;

export default defineConfig({
    testDir: "e2e",
    fullyParallel: true,
    forbidOnly: IN_CI,
    retries: IN_CI ? 1 : 0,
    workers: 2,
    reporter: IN_CI ? [["github"], ["html", { open: "never" }]] : "list",
    use: {
        baseURL: BASE_URL,
        browserName: "chromium",
        channel: "chromium",
        trace: "on-first-retry",
    },
    projects: [
        { name: "e2e", testMatch: /\.e2e\.ts$/ },
        { name: "a11y", testMatch: /\.a11y\.ts$/, use: { bypassCSP: true } },
    ],
    webServer: {
        command: `pnpm exec next start -p ${String(PORT)}`,
        url: BASE_URL,
        reuseExistingServer: !process.env.CI,
        timeout: SERVER_TIMEOUT_MS,
    },
});
