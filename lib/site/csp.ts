export const CSP_HEADER_NAME = "Content-Security-Policy";
export const CSP_META_EQUIV = "Content-Security-Policy";
export const VERCEL_PREVIEW_ENV = "preview";
export const VERCEL_TOOLBAR_ORIGIN = "https://vercel.live";

type Directive = readonly [name: string, sources: readonly string[]];

const HEADER_DIRECTIVES: readonly Directive[] = [
    ["frame-ancestors", ["'none'"]],
    ["object-src", ["'none'"]],
    ["base-uri", ["'self'"]],
    ["form-action", ["'self'"]],
];

const serialize = (directives: readonly Directive[]) =>
    directives.map(([name, sources]) => [name, ...sources].join(" ")).join("; ");

export const buildHeaderCsp = () => serialize(HEADER_DIRECTIVES);

export const buildMetaCsp = (scriptHashes: readonly string[], preview: boolean) => {
    const toolbar = preview ? [VERCEL_TOOLBAR_ORIGIN] : [];
    const unique = [...new Set(scriptHashes)].sort();
    return serialize([
        ["script-src", ["'self'", ...unique, ...toolbar]],
        ["style-src", ["'self'", "'unsafe-inline'", ...toolbar]],
    ]);
};
