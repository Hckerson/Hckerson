import { test as base, expect } from "@playwright/test";
import { BEACON_ROUTE } from "@/lib/constants";

export type CspGuard = { violations: string[] };

type Fixtures = { allowCspViolations: boolean; cspGuard: CspGuard };

const CSP_PROJECT = "e2e";
const CSP_CONSOLE = /Content Security Policy|Refused to/;
const VIOLATION_BINDING = "__reportCspViolation";

const listenForViolations = (binding: string) => {
    document.addEventListener("securitypolicyviolation", (event) => {
        const report = Reflect.get(window, binding);
        if (typeof report === "function") report(`${event.violatedDirective} ${event.blockedURI}`);
    });
};

export const test = base.extend<Fixtures>({
    allowCspViolations: [false, { option: true }],
    context: async ({ context }, provide) => {
        await context.route(`**${BEACON_ROUTE}`, (route) => route.abort());
        await provide(context);
    },
    cspGuard: [
        async ({ context, allowCspViolations }, provide, testInfo) => {
            const guard: CspGuard = { violations: [] };
            if (testInfo.project.name !== CSP_PROJECT) {
                await provide(guard);
                return;
            }
            await context.exposeBinding(VIOLATION_BINDING, (_source, report: string) => {
                guard.violations.push(report);
            });
            await context.addInitScript(listenForViolations, VIOLATION_BINDING);
            context.on("console", (message) => {
                if (CSP_CONSOLE.test(message.text())) guard.violations.push(message.text());
            });
            await provide(guard);
            if (!allowCspViolations) expect(guard.violations, "content security policy violations").toEqual([]);
        },
        { auto: true },
    ],
});

export { expect };
