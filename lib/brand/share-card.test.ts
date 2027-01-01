import { describe, expect, it } from "vitest";
import { shareCardChips, shareCardMonogramUri, SHARE_CARD_COLORS } from "@/lib/brand/share-card";
import { HOME_STATS } from "@/lib/data/home";

describe("shareCardChips", () => {
    it("puts the value first with a short label for counts", () => {
        expect(shareCardChips(HOME_STATS).slice(0, 2)).toEqual([
            { before: "", strong: "28,000+", after: " users served" },
            { before: "", strong: "5", after: " paid products" },
        ]);
    });

    it("keeps the label first for a ratio suffix", () => {
        expect(shareCardChips(HOME_STATS)[2]).toEqual({
            before: "CGPA ",
            strong: "4.55",
            after: " / 5",
        });
    });

    it("falls back to the lower-cased label when no short label exists", () => {
        expect(shareCardChips([{ label: "Open source repos", value: "12", evidence: "/work" }])).toEqual([
            { before: "", strong: "12", after: " open source repos" },
        ]);
    });
});

describe("shareCardMonogramUri", () => {
    it("fills the monogram with the card's text colour", () => {
        const uri = shareCardMonogramUri('<svg fill="currentColor"></svg>');
        const svg = Buffer.from(uri.split(",")[1] ?? "", "base64").toString("utf8");
        expect(svg).toBe(`<svg fill="${SHARE_CARD_COLORS.text}"></svg>`);
    });
});
