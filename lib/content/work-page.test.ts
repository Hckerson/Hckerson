import { describe, expect, it } from "vitest";
import { readWorkPage } from "@/lib/content/work-page";
import { readWorkIndex } from "@/lib/content/work";
import { WORK_FILTERS } from "@/lib/work/constants";

describe("readWorkPage", () => {
    it("lists every published case study as a card without its body", () => {
        const work = readWorkPage();

        expect(work.studies.map((study) => study.slug)).toEqual(
            readWorkIndex().map((study) => study.slug),
        );
        expect(work.studies.every((study) => !("body" in study))).toBe(true);
        expect(work.studies.every((study) => study.domains.length > 0)).toBe(
            true,
        );
    });

    it("keeps the portfolio link out of the profiles", () => {
        expect(readWorkPage().profiles.map((link) => link.key)).not.toContain(
            "portfolio",
        );
    });

    it("has at least one case study for every filter", () => {
        const { studies } = readWorkPage();

        for (const filter of WORK_FILTERS) {
            expect(
                studies.some((study) => study.domains.includes(filter)),
            ).toBe(true);
        }
    });

    it("reports whether any post is published", () => {
        expect(readWorkPage().hasPosts).toBe(false);
    });
});
