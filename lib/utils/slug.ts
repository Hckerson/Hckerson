const NON_ALPHANUMERIC = /[^a-z0-9]+/g;
const EDGE_HYPHENS = /^-+|-+$/g;

export const slugify = (input: string): string => {
    const normalized = input
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(NON_ALPHANUMERIC, "-")
        .replace(EDGE_HYPHENS, "");

    return normalized || "section";
};

export const createSlugger = () => {
    const counts = new Map<string, number>();

    return (heading: string): string => {
        const base = slugify(heading);
        const seen = counts.get(base) ?? 0;
        counts.set(base, seen + 1);

        return seen === 0 ? base : `${base}-${seen + 1}`;
    };
};
