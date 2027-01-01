export interface Site {
    description: string;
    host: string;
    name: string;
    subgroup: string;
    topic: string;
    url: string;
}

const LD_JSON =
    /<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g;

const isEntry = (value: Record<string, unknown>) =>
    typeof value["url"] === "string" &&
    typeof value["name"] === "string" &&
    typeof value["description"] === "string" &&
    typeof value["applicationCategory"] === "string";

const isPerson = (value: Record<string, unknown>) =>
    value["@type"] === "Person" && typeof value["url"] === "string" && typeof value["name"] === "string";

export const UNMATCHED_PERSON = "People, no group matched";

const SECTION = /<section[^>]*aria-labelledby="([^"]+)"[^>]*>([\s\S]*?)<\/section>/g;
const HREF = /href="([^"]+)"/g;

const collect = (value: unknown, found: Record<string, unknown>[], match: (record: Record<string, unknown>) => boolean) => {
    if (Array.isArray(value)) {
        for (const item of value) collect(item, found, match);
        return;
    }
    if (!value || typeof value !== "object") return;
    const record = value as Record<string, unknown>;
    if (match(record)) found.push(record);
    for (const child of Object.values(record)) collect(child, found, match);
};

const text = (html: string) =>
    html
        .replace(/<[^>]+>/g, "")
        .replaceAll("&amp;", "&")
        .replace(/\s+/g, " ")
        .trim();

export const linkKey = (url: string) => {
    try {
        const parsed = new URL(url);
        const path = parsed.pathname.replace(/\/+$/, "");
        return `${parsed.host.replace(/^www\./, "").toLowerCase()}${path.toLowerCase()}`;
    } catch {
        return url.toLowerCase();
    }
};

const groupsOf = (html: string) => {
    const groups = new Map<string, string>();
    for (const [, id, body] of html.matchAll(SECTION)) {
        const heading = new RegExp(`id="${id}"[^>]*>([\\s\\S]*?)</h[1-6]>`).exec(html)?.[1];
        if (!id || !body || heading === undefined) continue;
        for (const [, href] of body.matchAll(HREF)) if (href) groups.set(linkKey(href), text(heading));
    }
    return groups;
};

export const hostOf = (url: string) =>
    new URL(url).hostname.replace(/^www\./, "");

const blocks = (html: string) =>
    [...html.matchAll(LD_JSON)].flatMap(([, block]) => {
        try {
            return block ? [JSON.parse(block) as unknown] : [];
        } catch {
            return [];
        }
    });

export const parseSites = (html: string, subgroup: string): Site[] => {
    const found: Record<string, unknown>[] = [];
    const people: Record<string, unknown>[] = [];
    for (const block of blocks(html)) {
        collect(block, found, isEntry);
        collect(block, people, isPerson);
    }
    const groups = people.length > 0 ? groupsOf(html) : new Map<string, string>();
    const seen = new Set<string>();
    return [
        ...found.map((entry) => ({
            description: String(entry["description"]),
            host: hostOf(String(entry["url"])),
            name: String(entry["name"]),
            subgroup,
            topic: String(entry["applicationCategory"]),
            url: String(entry["url"]),
        })),
        ...people.map((person) => ({
            description: typeof person["knowsAbout"] === "string" ? person["knowsAbout"] : "",
            host: hostOf(String(person["url"])),
            name: String(person["name"]),
            subgroup,
            topic: groups.get(linkKey(String(person["url"]))) ?? UNMATCHED_PERSON,
            url: String(person["url"]),
        })),
    ]
        .filter((site) => {
            if (site.host === "stealth.pm" || seen.has(site.url)) return false;
            seen.add(site.url);
            return true;
        });
};
