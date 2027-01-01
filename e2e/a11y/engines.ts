import { readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

export type Finding = {
    engine: "axe" | "ibm";
    rule: string;
    target: string;
    message: string;
};

type IbmIssue = {
    ruleId: string;
    value: [string, string];
    path: Record<string, string>;
    message: string;
};

type IbmWindow = {
    ace: { Checker: new () => { check: (node: Document, rulesets: string[]) => Promise<{ results: IbmIssue[] }> } };
};

const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const IBM_RULESET = "WCAG_2_2";
const DEV_OVERLAY = "nextjs-portal";
const ACE_SOURCE = readFileSync(
    join(process.cwd(), "node_modules", "accessibility-checker-engine", "ace.js"),
    "utf8",
);

const runAxe = async (page: Page): Promise<Finding[]> => {
    const { violations } = await new AxeBuilder({ page })
        .withTags(AXE_TAGS)
        .exclude(DEV_OVERLAY)
        .analyze();
    return violations.flatMap((violation) =>
        violation.nodes.map((node) => ({
            engine: "axe" as const,
            rule: violation.id,
            target: node.target.map(String).join(" "),
            message: violation.help,
        })),
    );
};

const runIbm = async (page: Page): Promise<Finding[]> => {
    await page.evaluate(ACE_SOURCE);
    const issues = await page.evaluate(async (ruleset) => {
        const checker = new (window as unknown as IbmWindow).ace.Checker();
        const report = await checker.check(document, [ruleset]);
        return report.results
            .filter(({ value }) => value[0] === "VIOLATION" && value[1] === "FAIL")
            .map(({ ruleId, path, message }) => ({ ruleId, dom: path["dom"] ?? "", message }));
    }, IBM_RULESET);
    return issues
        .filter(({ dom }) => !dom.includes(DEV_OVERLAY))
        .map(({ ruleId, dom, message }) => ({ engine: "ibm" as const, rule: ruleId, target: dom, message }));
};

export const auditPage = async (page: Page): Promise<Finding[]> => [
    ...(await runAxe(page)),
    ...(await runIbm(page)),
];

export const formatFindings = (findings: Finding[]): string =>
    findings.map(({ engine, rule, target, message }) => `[${engine}] ${rule} at ${target}: ${message}`).join("\n");
