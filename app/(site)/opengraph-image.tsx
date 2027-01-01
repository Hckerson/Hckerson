import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { ShareCard } from "@/components/brand/share-card";
import {
    SHARE_CARD_FONTS,
    SHARE_CARD_PITCH,
    SHARE_CARD_SIZE,
    shareCardChips,
    shareCardMonogramUri,
    shareCardRingsUri,
} from "@/lib/brand/share-card";
import { readHome } from "@/lib/content/home";
import { HOME_COPY } from "@/lib/home/constants";

export const alt = `${HOME_COPY.name}, ${HOME_COPY.role}`;
export const size = SHARE_CARD_SIZE;
export const contentType = "image/png";

export default async function OpengraphImage() {
    const root = process.cwd();
    const monogram = await readFile(join(root, "public/brand/hk-monogram.svg"), "utf8");
    const fonts = await Promise.all(
        SHARE_CARD_FONTS.map(async ({ file, weight }) => ({
            name: "Inter",
            data: await readFile(join(root, file)),
            style: "normal" as const,
            weight,
        })),
    );
    return new ImageResponse(
        <ShareCard
            name={HOME_COPY.name}
            pitch={SHARE_CARD_PITCH}
            status={HOME_COPY.openNow}
            chips={shareCardChips(readHome().stats)}
            monogramSrc={shareCardMonogramUri(monogram)}
            ringsSrc={shareCardRingsUri()}
        />,
        {
            ...SHARE_CARD_SIZE,
            fonts,
        },
    );
}
