import { readFileSync, writeFileSync } from "node:fs";
import { parsePermanentBans } from "./ledger.ts";
import { parseSites } from "./parse.ts";
import { type Addition, type Override, renderDirectoryWithReport, SOURCE } from "./render.ts";
import { revisit } from "./run-revisit.ts";
import { SECTIONS, SUBGROUPS } from "./topics.ts";

const OUTPUT = "docs/resource-directory.md";
const OVERRIDES = "tools/resource-directory/overrides.json";
const ADDITIONS = "tools/resource-directory/additions.json";
const LEDGER = "docs/source-ledger.md";
const CHECK = process.argv.includes("--check");
const REVISIT = process.argv.includes("--revisit");

const fetchPage = async (subgroup: string) => {
    const response = await fetch(`${SOURCE}/${subgroup}`, {
        headers: { "User-Agent": "next-setup resource directory" },
    });
    if (!response.ok) throw new Error(`${subgroup}: HTTP ${response.status}`);
    return parseSites(await response.text(), subgroup);
};

const overrides = JSON.parse(readFileSync(OVERRIDES, "utf8")) as Record<string, Override>;
const sites = (await Promise.all(SUBGROUPS.map(fetchPage))).flat();
const additions = JSON.parse(readFileSync(ADDITIONS, "utf8")) as Addition[];
const ledger = parsePermanentBans(readFileSync(LEDGER, "utf8"));
const report = renderDirectoryWithReport(sites, SECTIONS, overrides, additions, ledger);
const unknown = Object.keys(overrides).filter((name) => !sites.some((site) => site.name === name));
const listedTwice = additions.filter((addition) => sites.some((site) => site.name === addition.name)).map((addition) => addition.name);
const summary = `${sites.length} sites; unsorted: ${report.unsorted.join(", ") || "none"}; folded niches: ${report.folded.join(", ") || "none"}; overrides with no site: ${unknown.join(", ") || "none"}; additions stealth.pm now lists: ${listedTwice.join(", ") || "none"}`;

if (REVISIT) {
    const { report: path, flagged } = await revisit(report.entries.map(({ name, url, checked }) => ({ name, url, ...(checked !== undefined && { checked }) })));
    console.log(`Revisited ${report.entries.length} links; ${flagged} flagged; report at ${path}`);
} else if (CHECK) {
    const current = readFileSync(OUTPUT, "utf8");
    if (current !== report.text) {
        console.error(`${OUTPUT} is out of date (${summary}). Run pnpm resources.`);
        process.exit(1);
    }
    console.log(`${OUTPUT} is current (${summary})`);
} else {
    writeFileSync(OUTPUT, report.text);
    console.log(`Wrote ${OUTPUT}: ${summary}`);
}
