import { createHash } from "node:crypto";

export interface Probe {
    status: number;
    finalUrl: string;
    title: string;
    error?: string;
}

export interface Seen {
    host: string;
    titleHash: string;
    status: number;
}

export interface Listed {
    name: string;
    url: string;
    checked?: string;
}

export type Flag = "down" | "blocked" | "moved" | "title" | "stale" | "unchecked";

export interface Finding {
    name: string;
    url: string;
    flags: Flag[];
    detail: string;
}

export const STALE_DAYS = 180;

const BLOCKED = new Set([401, 403, 429]);

export const hostOf = (url: string) => {
    try {
        return new URL(url).host.replace(/^www\./, "").toLowerCase();
    } catch {
        return "";
    }
};

const decode = (text: string) =>
    text
        .replaceAll("&amp;", "&")
        .replaceAll("&quot;", '"')
        .replaceAll("&#39;", "'")
        .replaceAll("&lt;", "<")
        .replaceAll("&gt;", ">")
        .replace(/\s+/g, " ")
        .trim();

export const titleOf = (html: string) => {
    const og = /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']*)["']/i.exec(html)?.[1];
    const tag = /<title[^>]*>([^<]*)<\/title>/i.exec(html)?.[1];
    return decode(og ?? tag ?? "");
};

export const hashTitle = (title: string) => createHash("sha256").update(title.toLowerCase()).digest("hex").slice(0, 16);

const daysBetween = (from: string, to: string) => Math.floor((Date.parse(to) - Date.parse(from)) / 86_400_000);

export const judge = (site: Listed, probe: Probe, seen: Seen | undefined, today: string): Finding | undefined => {
    const flags: Flag[] = [];
    const notes: string[] = [];
    if (BLOCKED.has(probe.status)) {
        flags.push("blocked");
        notes.push(`HTTP ${probe.status}`);
    } else if (probe.status === 0 || probe.status >= 400) {
        flags.push("down");
        notes.push(probe.error ?? `HTTP ${probe.status}`);
    }
    const from = hostOf(site.url);
    const to = hostOf(probe.finalUrl);
    if (probe.status > 0 && to !== "" && to !== from) {
        flags.push("moved");
        notes.push(`now ${probe.finalUrl}`);
    }
    if (seen !== undefined && probe.title !== "" && seen.titleHash !== hashTitle(probe.title)) {
        flags.push("title");
        notes.push(`title "${probe.title}"`);
    }
    if (site.checked === undefined) flags.push("unchecked");
    else if (daysBetween(site.checked, today) > STALE_DAYS) {
        flags.push("stale");
        notes.push(`checked ${site.checked}`);
    }
    return flags.length === 0 ? undefined : { name: site.name, url: site.url, flags, detail: notes.join("; ") };
};

const cell = (text: string) => text.replaceAll("|", "\\|");

export const renderReport = (today: string, total: number, findings: Finding[]) => {
    const rows = [...findings]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((finding) => `| [${cell(finding.name)}](${finding.url}) | ${finding.flags.join(", ")} | ${cell(finding.detail)} |`);
    const count = (flag: Flag) => findings.filter((finding) => finding.flags.includes(flag)).length;
    const tally = (["down", "blocked", "moved", "title", "stale", "unchecked"] as const).map((flag) => `${flag} ${count(flag)}`).join(", ");
    return `# Resource directory revisit (${today})\n\nChecked ${total} listed links; ${findings.length} flagged (${tally}). Only flagged sites are read again; \`blocked\` means the site refuses automated reads (401, 403, 429), not that it is gone, and a title change on a site with a changing title is noise, not a finding.\n\n| Site | Flags | Detail |\n| --- | --- | --- |\n${rows.join("\n")}\n`;
};
