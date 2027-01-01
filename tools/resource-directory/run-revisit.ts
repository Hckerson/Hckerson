import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { type Finding, hashTitle, hostOf, judge, type Listed, type Probe, renderReport, type Seen, titleOf } from "./revisit.ts";

const OUT = ".skill-data/resource-directory";
const STATE = `${OUT}/revisit-state.json`;
const LIMIT = 6;
const TIMEOUT = 15_000;

const RETRY_AFTER = 2_000;

const once = async (url: string): Promise<Probe> => {
    try {
        const response = await fetch(url, {
            redirect: "follow",
            signal: AbortSignal.timeout(TIMEOUT),
            headers: { "User-Agent": "resource directory revisit" },
        });
        const html = (response.headers.get("content-type") ?? "").includes("html") ? await response.text() : "";
        return { status: response.status, finalUrl: response.url, title: titleOf(html) };
    } catch (error) {
        const cause = error instanceof Error && error.cause instanceof Error ? `: ${error.cause.message}` : "";
        return { status: 0, finalUrl: url, title: "", error: `${error instanceof Error ? error.message : "request failed"}${cause}` };
    }
};

const probe = async (url: string) => {
    const first = await once(url);
    if (first.status !== 0) return first;
    await new Promise((resolve) => setTimeout(resolve, RETRY_AFTER));
    return once(url);
};

export const revisit = async (sites: Listed[], today = new Date().toISOString().slice(0, 10)) => {
    const state: Record<string, Seen> = existsSync(STATE) ? (JSON.parse(readFileSync(STATE, "utf8")) as Record<string, Seen>) : {};
    const next: Record<string, Seen> = { ...state };
    const findings: Finding[] = [];
    const queue = [...sites];
    const worker = async () => {
        for (let site = queue.shift(); site !== undefined; site = queue.shift()) {
            const result = await probe(site.url);
            const finding = judge(site, result, state[site.name], today);
            if (finding) findings.push(finding);
            if (result.status > 0 && result.status < 400) {
                next[site.name] = { host: hostOf(result.finalUrl), titleHash: hashTitle(result.title), status: result.status };
            }
        }
    };
    await Promise.all(Array.from({ length: LIMIT }, worker));
    mkdirSync(OUT, { recursive: true });
    const report = `${OUT}/revisit-${today}.md`;
    writeFileSync(report, renderReport(today, sites.length, findings));
    writeFileSync(STATE, `${JSON.stringify(next, null, 4)}\n`);
    return { report, flagged: findings.length };
};
