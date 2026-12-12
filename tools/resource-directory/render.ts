import type { Site } from "./parse.ts";
import { TOPICS, UNKNOWN_TOPIC } from "./topics.ts";

export interface Override {
    kind?: string;
    status: string;
    layers?: string;
}

export interface Addition {
    name: string;
    url: string;
    kind: string;
    status: string;
    layers?: string;
    description: string;
}

const PAGE_AGENT = "pagecraft (ui-sources)";

export const SOURCE = "https://www.stealth.pm";

const HEADER = `# Resource directory

A tagged snapshot of the Resources section of [stealth.pm](${SOURCE}): outside sites in nine subgroups, each split into topics. Every skill that sources anything reads its part of this file; it widens a sweep and never sets the order. Stealth UI's own components are not part of it and stay out of every source map.

- **Refresh:** \`pnpm resources\` re-reads the site and rewrites this file; \`pnpm resources --check\` fails when the site has changed. Never edit the tables by hand: tags live in \`tools/resource-directory/overrides.json\` (per site), \`additions.json\` (sources stealth.pm does not list) and \`topics.ts\` (per topic).
- **Layers:** the pagecraft layers a source covers, by number, plus \`micro\` (a micro-interaction on a control) and \`effect\` (a decorative effect). The \`ui-sources\` agent sweeps a layer through every row tagged with it, in shuffled order; no row outranks another.
- **Kind:** registry (a shadcn registry ui-sources can read), library (components without a registry), package (installed through stackcraft), design system (brings its own primitives), reference (to study, never to copy), authoring app, web tool, asset source, reading, service, agent tooling, desktop app.
- **Status:** \`new\` means nobody has vetted it yet. Every site is vetted like any other source before it is used; a banned or lint-banned site is never proposed.
`;

const cell = (text: string) => text.replaceAll("|", "\\|").replaceAll("\n", " ");

const usedBy = (base: string, layers?: string) =>
    layers ? `${base}; layers ${layers}` : base;

const row = (site: Site, overrides: Record<string, Override>) => {
    const topic = TOPICS[site.topic] ?? UNKNOWN_TOPIC;
    const override = overrides[site.name];
    return `| [${cell(site.name)}](${site.url}) | ${override?.kind ?? topic.kind} | ${cell(override?.status ?? "new")} | ${usedBy(topic.usedBy, override?.layers)} | ${cell(site.description)} |`;
};

const additionRow = (addition: Addition) =>
    `| [${cell(addition.name)}](${addition.url}) | ${addition.kind} | ${cell(addition.status)} | ${usedBy(PAGE_AGENT, addition.layers)} | ${cell(addition.description)} |`;

const TABLE_HEAD = "| Site | Kind | Status | Used by | What it is |\n| --- | --- | --- | --- | --- |";

const additionsSection = (additions: Addition[]) => {
    if (additions.length === 0) return "";
    const rows = [...additions]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map(additionRow)
        .join("\n");
    return `\n\n## Added outside Stealth (${additions.length})\n\nComponent registries the \`ui-sources\` agent reads that stealth.pm does not list, mostly from the live shadcn index, vetted the same way.\n\n${TABLE_HEAD}\n${rows}`;
};

const group = <T>(items: T[], key: (item: T) => string) => {
    const groups = new Map<string, T[]>();
    for (const item of items) groups.set(key(item), [...(groups.get(key(item)) ?? []), item]);
    return groups;
};

export const renderDirectory = (
    sites: Site[],
    subgroups: readonly string[],
    overrides: Record<string, Override>,
    additions: Addition[] = [],
) => {
    const bySubgroup = group(sites, (site) => site.subgroup);
    const sections = subgroups.map((subgroup) => {
        const members = bySubgroup.get(subgroup) ?? [];
        const title = `## [${subgroup[0].toUpperCase()}${subgroup.slice(1)}](${SOURCE}/${subgroup}) (${members.length})`;
        if (members.length === 0) return `${title}\n\nNo sites listed.`;
        const topics = [...group(members, (site) => site.topic)].map(
            ([topic, list]) =>
                `### ${topic}\n\n${TABLE_HEAD}\n${list.map((site) => row(site, overrides)).join("\n")}`,
        );
        return `${title}\n\n${topics.join("\n\n")}`;
    });
    return `${HEADER}\n${sections.join("\n\n")}${additionsSection(additions)}\n`;
};
