import type { HomeStat } from "@/lib/types/pages";

export const SHARE_CARD_SIZE = { width: 1200, height: 630 } as const;

export const SHARE_CARD_COLORS = {
    background: "#0c0c0d",
    card: "#161618",
    text: "#f4f4f5",
    textSecondary: "#b4b4b8",
    textMuted: "#8b8b90",
    success: "#3ecf6e",
    ring: "#323236",
    ringCore: "#262629",
} as const;

export const SHARE_CARD_FONTS = [
    { file: "assets/fonts/Inter-Regular.ttf", weight: 400 },
    { file: "assets/fonts/Inter-Medium.ttf", weight: 500 },
] as const;

export const SHARE_CARD_PITCH =
    "I build payments, identity, and verification systems in production with TypeScript, NestJS, PostgreSQL, React, and Next.js.";

export const RING_CENTRE = { x: 960, y: 90 } as const;
export const RING_RADII = [50, 108, 166, 224, 282, 340, 398, 456] as const;
export const RING_CORE_RADIUS = 34;
const RING_PANEL = { width: 1120, height: 432 } as const;

const SHORT_STAT_LABELS: Readonly<Record<string, string>> = {
    "Active users served": "users served",
    "Paid products shipped": "paid products",
};

export type ShareCardChip = { before: string; strong: string; after: string };

export const shareCardChips = (stats: readonly HomeStat[]): ShareCardChip[] =>
    stats.map(({ label, value, suffix = "" }) =>
        suffix.trimStart().startsWith("/")
            ? { before: `${label} `, strong: value, after: suffix }
            : {
                  before: "",
                  strong: `${value}${suffix}`,
                  after: ` ${SHORT_STAT_LABELS[label] ?? label.toLowerCase()}`,
              },
    );

export const ringOpacity = (index: number): string =>
    Math.max(0.15, 1 - index * 0.13).toFixed(2);

const toDataUri = (svg: string): string =>
    `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

export const shareCardRingsUri = (): string => {
    const rings = RING_RADII.map(
        (radius, index) =>
            `<circle cx="${RING_CENTRE.x}" cy="${RING_CENTRE.y}" r="${radius}" stroke-opacity="${ringOpacity(index)}"/>`,
    ).join("");
    return toDataUri(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${RING_PANEL.width}" height="${RING_PANEL.height}"><g fill="none" stroke="${SHARE_CARD_COLORS.ring}">${rings}</g><circle cx="${RING_CENTRE.x}" cy="${RING_CENTRE.y}" r="${RING_CORE_RADIUS}" fill="${SHARE_CARD_COLORS.ringCore}"/></svg>`,
    );
};

export const shareCardMonogramUri = (svg: string): string =>
    toDataUri(svg.replace('fill="currentColor"', `fill="${SHARE_CARD_COLORS.text}"`));

export { RING_PANEL as SHARE_CARD_PANEL };
