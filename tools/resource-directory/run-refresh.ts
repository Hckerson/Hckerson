import { readFileSync, writeFileSync } from "node:fs";
import { parseSites } from "./parse.ts";
import { type Override, renderDirectory, SOURCE } from "./render.ts";
import { SUBGROUPS, TOPICS } from "./topics.ts";

const OUTPUT = "docs/resource-directory.md";
const OVERRIDES = "tools/resource-directory/overrides.json";
const CHECK = process.argv.includes("--check");

const fetchPage = async (subgroup: string) => {
    const response = await fetch(`${SOURCE}/${subgroup}`, {
        headers: { "User-Agent": "next-setup resource directory" },
    });
    if (!response.ok) throw new Error(`${subgroup}: HTTP ${response.status}`);
    return parseSites(await response.text(), subgroup);
};

const overrides = JSON.parse(readFileSync(OVERRIDES, "utf8")) as Record<string, Override>;
const sites = (await Promise.all(SUBGROUPS.map(fetchPage))).flat();
const output = renderDirectory(sites, SUBGROUPS, overrides);
const unsorted = [...new Set(sites.map((site) => site.topic))].filter((topic) => !TOPICS[topic]);
const unknown = Object.keys(overrides).filter((name) => !sites.some((site) => site.name === name));
const summary = `${sites.length} sites; unsorted topics: ${unsorted.join(", ") || "none"}; overrides with no site: ${unknown.join(", ") || "none"}`;

if (CHECK) {
    const current = readFileSync(OUTPUT, "utf8");
    if (current !== output) {
        console.error(`${OUTPUT} is out of date (${summary}). Run pnpm resources.`);
        process.exit(1);
    }
    console.log(`${OUTPUT} is current (${summary})`);
} else {
    writeFileSync(OUTPUT, output);
    console.log(`Wrote ${OUTPUT}: ${summary}`);
}
