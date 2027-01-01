import { createHash } from "node:crypto";
import { buildMetaCsp, CSP_META_EQUIV } from "../../lib/site/csp.ts";

const SCRIPT_PATTERN = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;
const SRC_ATTRIBUTE = /(?:^|\s)src\s*=/i;
const DATA_BLOCK_TYPE = /(?:^|\s)type\s*=\s*["']?application\/(?:ld\+)?json\b/i;
const CHARSET_META = /<meta\s+charset\s*=\s*["']?utf-8["']?\s*\/?>/i;
const CSP_META = new RegExp(`<meta http-equiv="${CSP_META_EQUIV}" content="([^"]*)"\\s*/?>`, "gi");
const FIRST_SCRIPT = /<script\b/i;
const HASH_SOURCE = /'sha256-[A-Za-z0-9+/=]+'/g;

export const hashScript = (body: string) =>
    `'sha256-${createHash("sha256").update(body, "utf8").digest("base64")}'`;

export const findInlineScripts = (html: string) =>
    [...html.matchAll(SCRIPT_PATTERN)]
        .filter(([, attributes = ""]) => !SRC_ATTRIBUTE.test(attributes) && !DATA_BLOCK_TYPE.test(attributes))
        .map(([, , body = ""]) => body);

const escapeAttribute = (value: string) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;");

const stripCspMeta = (html: string) => html.replace(CSP_META, "");

export const injectCspMeta = (html: string, preview: boolean) => {
    const clean = stripCspMeta(html);
    const charset = CHARSET_META.exec(clean);
    if (!charset) throw new Error("no <meta charset> to place the policy after");
    const policy = buildMetaCsp(findInlineScripts(clean).map(hashScript), preview);
    const meta = `<meta http-equiv="${CSP_META_EQUIV}" content="${escapeAttribute(policy)}"/>`;
    const at = charset.index + charset[0].length;
    return clean.slice(0, at) + meta + clean.slice(at);
};

export const auditCspMeta = (html: string) => {
    const issues: string[] = [];
    const metas = [...html.matchAll(CSP_META)];
    if (metas.length !== 1) return [`expected one policy meta, found ${metas.length}`];
    const [meta] = metas;
    const metaAt = meta?.index ?? 0;
    const scriptAt = html.search(FIRST_SCRIPT);
    if (scriptAt !== -1 && scriptAt < metaAt) issues.push("policy meta sits after the first <script>");
    const allowed = new Set(meta?.[1]?.match(HASH_SOURCE) ?? []);
    const uncovered = findInlineScripts(html).filter((body) => !allowed.has(hashScript(body)));
    if (uncovered.length > 0) issues.push(`${uncovered.length} inline script(s) not covered by a hash`);
    return issues;
};
