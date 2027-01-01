import { fileURLToPath } from "node:url";
import { playwright } from "@vitest/browser-playwright";
import { configDefaults, defineConfig } from "vitest/config";

const local = (path: string) => fileURLToPath(new URL(path, import.meta.url));

const serverOnlyStub = local("./node_modules/server-only/empty.js");

const publicEnv = Object.fromEntries(
    Object.entries(process.env).filter(([key]) =>
        key.startsWith("NEXT_PUBLIC_"),
    ),
);

const excluded = [...configDefaults.exclude, ".claude/**", "e2e/**"];

export default defineConfig({
    resolve: {
        tsconfigPaths: true,
        alias: { "server-only": serverOnlyStub },
    },
    test: {
        testTimeout: 30_000,
        projects: [
            {
                extends: true,
                test: {
                    name: "unit",
                    include: ["**/*.test.ts"],
                    exclude: excluded,
                },
            },
            {
                extends: true,
                resolve: {
                    alias: {
                        "@/app/fonts": local("./tools/test/fonts-stub.ts"),
                        "@/styles/globals.css": local("./tools/test/empty.css"),
                    },
                },
                define: { "process.env": JSON.stringify(publicEnv) },
                css: { postcss: { plugins: [] } },
                oxc: { jsx: { runtime: "automatic" } },
                test: {
                    name: "components",
                    include: ["**/*.test.tsx"],
                    exclude: excluded,
                    browser: {
                        enabled: true,
                        headless: true,
                        provider: playwright({
                            launchOptions: { channel: "chromium" },
                        }),
                        instances: [{ browser: "chromium" }],
                    },
                },
            },
        ],
    },
});
