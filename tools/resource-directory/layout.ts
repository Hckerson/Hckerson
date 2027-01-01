import { TOPICS } from "./topics.ts";

export interface Place {
    topic: string;
    niche?: string;
    evidence?: string;
    checked?: string;
}

export interface Entry extends Place {
    name: string;
    url: string;
    kind: string;
    status: string;
    usedBy: string;
    description: string;
    also: Place[];
}

export interface NicheBlock {
    niche: string;
    members: Entry[];
    refs: Entry[];
}

export interface TopicBlock {
    topic: string;
    loose: Entry[];
    looseRefs: Entry[];
    niches: NicheBlock[];
}

export interface SectionBlock {
    title: string;
    topics: TopicBlock[];
    folded: string[];
}

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name);

const refersTo = (entry: Entry, topic: string, niche?: string) =>
    entry.also.some((place) => place.topic === topic && place.niche === niche);

const distinct = (entries: Entry[]) => new Set(entries.map((entry) => entry.name)).size;

const layoutTopic = (topic: string, entries: Entry[], folded: string[]): TopicBlock => {
    const loose = entries.filter((entry) => entry.topic === topic && entry.niche === undefined);
    const looseRefs = entries.filter((entry) => refersTo(entry, topic));
    const niches: NicheBlock[] = [];
    for (const niche of TOPICS[topic]?.niches ?? []) {
        const members = entries.filter((entry) => entry.topic === topic && entry.niche === niche);
        const refs = entries.filter((entry) => refersTo(entry, topic, niche));
        if (distinct([...members, ...refs]) >= 2) {
            niches.push({ niche, members: members.sort(byName), refs: refs.sort(byName) });
        } else if (members.length + refs.length > 0) {
            folded.push(`${topic} › ${niche}`);
            loose.push(...members);
            looseRefs.push(...refs.filter((ref) => !looseRefs.includes(ref)));
        }
    }
    return { topic, loose: loose.sort(byName), looseRefs: looseRefs.sort(byName), niches };
};

export const layoutSection = (title: string, topics: string[], entries: Entry[]): SectionBlock => {
    const folded: string[] = [];
    const blocks = topics
        .map((topic) => layoutTopic(topic, entries, folded))
        .filter((block) => block.loose.length + block.looseRefs.length + block.niches.length > 0);
    return { title, topics: blocks, folded };
};

const slug = (text: string) =>
    text
        .toLowerCase()
        .trim()
        .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, "")
        .replaceAll(" ", "-");

export const placeKey = (place: Place) => (place.niche === undefined ? `t:${place.topic}` : `n:${place.topic}>${place.niche}`);

export const shownPlace = (place: Place, anchors: Map<string, string>): Place =>
    place.niche !== undefined && !anchors.has(placeKey(place)) ? { topic: place.topic } : place;

export const anchorsFor = (title: string, sections: SectionBlock[], extra: string[] = []) => {
    const seen = new Map<string, number>();
    const anchors = new Map<string, string>();
    const claim = (key: string, text: string) => {
        const base = slug(text);
        const count = seen.get(base) ?? 0;
        seen.set(base, count + 1);
        anchors.set(key, count === 0 ? base : `${base}-${count}`);
    };
    claim("title", title);
    for (const section of sections) {
        claim(`s:${section.title}`, section.title);
        for (const block of section.topics) {
            claim(placeKey(block), block.topic);
            for (const niche of block.niches) claim(placeKey({ topic: block.topic, niche: niche.niche }), niche.niche);
        }
    }
    for (const heading of extra) claim(`t:${heading}`, heading);
    return anchors;
};

const counted = (count: number, refs: number) => (refs > 0 ? `(${count}, +${refs} also)` : `(${count})`);

const topicCount = (block: TopicBlock) =>
    block.loose.length + block.niches.reduce((total, niche) => total + niche.members.length, 0);

const topicRefs = (block: TopicBlock) =>
    new Set([...block.looseRefs, ...block.niches.flatMap((niche) => niche.refs)].map((entry) => entry.name)).size;

export const sectionCount = (section: SectionBlock) => section.topics.reduce((total, block) => total + topicCount(block), 0);

export const renderMap = (sections: SectionBlock[], anchors: Map<string, string>, unsorted = 0) => {
    const link = (text: string, key: string) => `[${text}](#${anchors.get(key) ?? ""})`;
    const lines = sections.flatMap((section) => [
        `- ${link(section.title, `s:${section.title}`)} (${sectionCount(section)})`,
        ...section.topics.flatMap((block) => [
            `  - ${link(block.topic, placeKey(block))} ${counted(topicCount(block), topicRefs(block))}`,
            ...block.niches.map(
                (niche) =>
                    `    - ${link(niche.niche, placeKey({ topic: block.topic, niche: niche.niche }))} ${counted(niche.members.length, niche.refs.length)}`,
            ),
        ]),
    ]);
    if (unsorted > 0) lines.push(`- ${link("Unsorted", "t:Unsorted")} (${unsorted})`);
    return `**Map.** Sites per section, topic and niche; each name jumps to its heading. A count of \`+n also\` is sites whose full row lives in another topic and that are only cross-referenced here.\n\n${lines.join("\n")}`;
};
