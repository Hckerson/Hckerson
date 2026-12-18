import type { EmphasisSegment } from "@/lib/types/resume";

const ALLOWED_TAG = /<(b|code)>([\s\S]*?)<\/\1>/gi;
const ANY_TAG = /<[^>]+>/g;

const ENTITIES: Record<string, string> = {
    "&amp;": "&",
    "&lt;": "<",
    "&gt;": ">",
    "&quot;": '"',
    "&#39;": "'",
};

const ENTITY_PATTERN = /&(?:amp|lt|gt|quot|#39);/g;

export const decodeEntities = (input: string): string =>
    input.replace(ENTITY_PATTERN, (entity) => ENTITIES[entity] ?? entity);

const stripTags = (input: string): string =>
    decodeEntities(input.replace(ANY_TAG, ""));

export const parseEmphasis = (input: string): EmphasisSegment[] => {
    const segments: EmphasisSegment[] = [];
    let cursor = 0;

    for (const match of input.matchAll(ALLOWED_TAG)) {
        const index = match.index ?? 0;

        if (index > cursor) {
            const plain = stripTags(input.slice(cursor, index));
            if (plain) segments.push({ type: "text", value: plain });
        }

        const tag = match[1]?.toLowerCase();
        const inner = stripTags(match[2] ?? "");

        if (inner) {
            segments.push({
                type: tag === "code" ? "code" : "bold",
                value: inner,
            });
        }

        cursor = index + match[0].length;
    }

    if (cursor < input.length) {
        const tail = stripTags(input.slice(cursor));
        if (tail) segments.push({ type: "text", value: tail });
    }

    return segments;
};
