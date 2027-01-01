import { HEADER, SOURCE } from "./header.ts";
import { isInLedger, type LedgerBans } from "./ledger.ts";
import { linkKey, type Site } from "./parse.ts";
import { anchorsFor, type Entry, layoutSection, type Place, placeKey, renderMap, type SectionBlock, sectionCount, shownPlace } from "./layout.ts";
import { placeAll, placeName } from "./place.ts";
import { SUBGROUPS, TOPIC_ALIASES, TOPICS, UNSORTED } from "./topics.ts";

export { SOURCE } from "./header.ts";
export { placeTopic } from "./place.ts";

export interface Override {
    kind?: string;
    status: string;
    layers?: string;
    url?: string;
    topic?: string;
    niche?: string;
    evidence?: string;
    checked?: string;
    also?: Place[];
}

export interface Addition {
    name: string;
    url: string;
    kind: string;
    status: string;
    layers?: string;
    description: string;
    topic?: string;
    niche?: string;
    evidence?: string;
    checked?: string;
    also?: Place[];
}

export interface DirectoryReport {
    text: string;
    folded: string[];
    unsorted: string[];
    entries: Entry[];
    blocks: SectionBlock[];
}

const PAGE_AGENT = "pagecraft (ui-sources)";
const OFF_STEALTH = "not on stealth.pm";
const NO_BANS: LedgerBans = { names: new Set(), hosts: new Set(), namespaces: new Set() };

const cell = (text: string) => text.replaceAll("|", "\\|").replaceAll("\n", " ");

const usedBy = (base: string, layers?: string) => (layers ? `${base}; layers ${layers}` : base);

const TABLE_HEAD = "| Site | Kind | Status | Used by | What it is |\n| --- | --- | --- | --- | --- |";

type Anchors = Map<string, string>;

const jump = (place: Place, anchors: Anchors) => {
    const shown = shownPlace(place, anchors);
    return `[${placeName(shown)}](#${anchors.get(placeKey(shown)) ?? ""})`;
};

const alsoIn = (entry: Entry, anchors: Anchors) =>
    entry.also.length === 0 ? "" : ` Also in: ${entry.also.map((place) => jump(place, anchors)).join(", ")}.`;

const line = (entry: Entry, anchors: Anchors = new Map()) =>
    `| [${cell(entry.name)}](${entry.url}) | ${entry.kind} | ${cell(entry.status)} | ${entry.usedBy} | ${cell(entry.description)}${alsoIn(entry, anchors)} |`;

const alsoHere = (refs: Entry[], anchors: Anchors) =>
    `Also here: ${refs.map((entry) => `[${cell(entry.name)}](#${anchors.get(placeKey(shownPlace(entry, anchors))) ?? ""})`).join(", ")}.`;

const isBanned = (status?: string) => status !== undefined && /permanently banned|^lint-banned/.test(status);

const proof = (source: { evidence?: string; checked?: string }) => ({
    ...(source.evidence !== undefined && { evidence: source.evidence }),
    ...(source.checked !== undefined && { checked: source.checked }),
});

const samePlace = (a: Place, b: Place) => a.topic === b.topic && a.niche === b.niche;

const withLaterPages = (sites: Site[]) => {
    const first = new Map<string, Site & { later: Place[] }>();
    for (const site of sites) {
        const key = linkKey(site.url);
        const earlier = first.get(key);
        const topic = TOPIC_ALIASES[site.topic] ?? site.topic;
        if (!earlier) first.set(key, { ...site, later: [] });
        else if (TOPICS[topic]) earlier.later.push({ topic });
    }
    return [...first.values()];
};

const addLater = (entry: Entry, later: Place[]): Entry => {
    const extra = later.filter((place) => !samePlace(place, entry) && !entry.also.some((known) => samePlace(known, place)));
    return extra.length === 0 || entry.topic === UNSORTED ? entry : { ...entry, also: [...entry.also, ...extra] };
};

const fromSite = (site: Site, override?: Override): Entry => {
    const topic = override?.topic ?? TOPIC_ALIASES[site.topic] ?? site.topic;
    const base = { name: site.name, url: override?.url ?? site.url, status: override?.status ?? "new", description: site.description };
    if (override?.topic === undefined && !TOPICS[topic]) {
        return { ...base, kind: override?.kind ?? "unsorted", usedBy: `stealth.pm topic "${site.topic}"`, topic: UNSORTED, also: [] };
    }
    const main = { topic, ...(override?.niche !== undefined && { niche: override.niche }), ...proof(override ?? {}) };
    const use = placeAll(site.name, main, override?.also);
    return { ...base, ...main, kind: override?.kind ?? use.kind, usedBy: usedBy(use.usedBy, override?.layers), also: override?.also ?? [] };
};

const fromAddition = (addition: Addition, topic: string): Entry => {
    const main = { topic, ...(addition.niche !== undefined && { niche: addition.niche }), ...proof(addition) };
    placeAll(addition.name, main, addition.also);
    return {
        ...main,
        name: addition.name,
        url: addition.url,
        kind: addition.kind,
        status: addition.status.includes(OFF_STEALTH) ? addition.status : `${addition.status}; ${OFF_STEALTH}`,
        usedBy: usedBy(PAGE_AGENT, addition.layers),
        description: addition.description,
        also: addition.also ?? [],
    };
};

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name);

const tableWith = (members: Entry[], refs: Entry[], anchors: Anchors) =>
    [
        ...(members.length > 0 ? [`${TABLE_HEAD}\n${members.map((entry) => line(entry, anchors)).join("\n")}`] : []),
        ...(refs.length > 0 ? [alsoHere(refs, anchors)] : []),
    ].join("\n\n");

const sectionBlock = (section: SectionBlock, anchors: Anchors, subgroup: string) => {
    const fetched = (SUBGROUPS as readonly string[]).includes(subgroup);
    const title = fetched ? `## [${section.title}](${SOURCE}/${subgroup})` : `## ${section.title}`;
    if (section.topics.length === 0) return `${title}\n\nNo sites listed.`;
    const blocks = section.topics.map((block) =>
        [
            `### ${block.topic}`,
            ...(block.loose.length + block.looseRefs.length > 0 ? [tableWith(block.loose, block.looseRefs, anchors)] : []),
            ...block.niches.map((niche) => `#### ${niche.niche}\n\n${tableWith(niche.members, niche.refs, anchors)}`),
        ].join("\n\n"),
    );
    return `${title}\n\n${blocks.join("\n\n")}`;
};

const unsortedSection = (entries: Entry[]) =>
    entries.length === 0
        ? ""
        : `\n\n## ${UNSORTED}\n\nSites under a stealth.pm topic \`topics.ts\` does not map yet; each needs a topic before any skill reads it.\n\n${TABLE_HEAD}\n${[...entries].sort(byName).map((entry) => line(entry)).join("\n")}`;

const additionsSection = (additions: Addition[]) => {
    if (additions.length === 0) return "";
    const rows = [...additions]
        .sort(byName)
        .map((addition) => line({ ...addition, usedBy: usedBy(PAGE_AGENT, addition.layers), topic: "", also: [] }))
        .join("\n");
    return `\n\n## Added outside Stealth (${additions.length})\n\nComponent registries the \`ui-sources\` agent reads that stealth.pm does not list, mostly from the live shadcn index, vetted the same way. Additions placed in a topic are listed there instead.\n\n${TABLE_HEAD}\n${rows}`;
};

export const renderDirectoryWithReport = (
    sites: Site[],
    sections: readonly string[],
    overrides: Record<string, Override>,
    additions: Addition[] = [],
    ledger: LedgerBans = NO_BANS,
): DirectoryReport => {
    const kept = withLaterPages(sites.map((site) => ({ ...site, url: overrides[site.name]?.url ?? site.url }))).filter(
        (site) => !isBanned(overrides[site.name]?.status) && !isInLedger(ledger, site.name, site.url),
    );
    const listed = additions.filter((addition) => !isBanned(addition.status) && !isInLedger(ledger, addition.name, addition.url));
    const all = [
        ...kept.map((site) => addLater(fromSite(site, overrides[site.name]), site.later)),
        ...listed.flatMap((addition) => (addition.topic ? [fromAddition(addition, addition.topic)] : [])),
    ];
    const unsorted = all.filter((entry) => entry.topic === UNSORTED);
    const entries = all.filter((entry) => entry.topic !== UNSORTED);
    const blocks = sections.map((section) =>
        layoutSection(
            `${section.charAt(0).toUpperCase()}${section.slice(1)}`,
            Object.keys(TOPICS).filter((topic) => TOPICS[topic]?.subgroup === section),
            entries,
        ),
    );
    const anchors = anchorsFor("Resource directory", blocks, unsorted.length > 0 ? [UNSORTED] : []);
    const body = blocks.map((block, at) => sectionBlock(block, anchors, sections[at] ?? "")).join("\n\n");
    const loose = listed.filter((addition) => !addition.topic);
    const total = blocks.reduce((sum, block) => sum + sectionCount(block), 0);
    const map = renderMap(blocks, anchors, unsorted.length);
    return {
        text: `${HEADER}\n${map}\n\nListed: ${total} sites.\n\n${body}${unsortedSection(unsorted)}${additionsSection(loose)}\n`,
        folded: blocks.flatMap((block) => block.folded),
        unsorted: unsorted.map((entry) => `${entry.name} (${entry.usedBy})`),
        entries: all,
        blocks,
    };
};

export const renderDirectory = (...args: Parameters<typeof renderDirectoryWithReport>) => renderDirectoryWithReport(...args).text;
