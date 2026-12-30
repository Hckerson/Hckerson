import { describe, expect, it } from "vitest";
import { conformanceDifferences } from "./conformance-cases";

const CASES = '{"cases":[{"name":"broken JSON","status":400}]}\n';

describe("conformanceDifferences", () => {
    it("passes when every backend holds the identical copy", () => {
        expect(
            conformanceDifferences({ nest: CASES, go: CASES, java: CASES }),
        ).toEqual([]);
    });

    it("names a backend whose copy differs from the first present one", () => {
        expect(
            conformanceDifferences({
                nest: CASES,
                go: CASES.replace("400", "422"),
                java: CASES,
            }),
        ).toEqual(["go: differs from nest"]);
    });

    it("treats a formatting-only change as a difference", () => {
        expect(
            conformanceDifferences({
                nest: CASES,
                python: CASES.replace(",", ", "),
            }),
        ).toEqual(["python: differs from nest"]);
    });

    it("names a backend that has no copy", () => {
        expect(
            conformanceDifferences({
                nest: undefined,
                go: CASES,
                csharp: CASES,
            }),
        ).toEqual(["nest: missing"]);
    });
});
