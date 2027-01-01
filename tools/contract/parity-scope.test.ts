import { describe, expect, it } from "vitest";
import { parityScope, STARTER_ONLY_GATE } from "./parity-scope";

const CONTRACTS = {
    "nest-setup": "../nest-setup/openapi.json",
    "go-setup": "../../../go/go-setup/openapi.json",
    "c#-setup": "../../../c#/c#-setup/openapi.json",
    "python-setup": "../../../python/python-setup/openapi.json",
    "java-setup": "../../../java/java-setup/openapi.json",
};

const existing =
    (...paths: string[]) =>
    (path: string): boolean =>
        paths.includes(path);

describe("parityScope", () => {
    it("is a starter-only gate when no starter contract exists", () => {
        expect(parityScope(CONTRACTS, existing())).toStrictEqual({
            kind: "starter-only",
            message: STARTER_ONLY_GATE,
        });
        expect(STARTER_ONLY_GATE).toBe(
            "starter-only gate: run pnpm contract:parity in next-setup",
        );
    });

    it("runs and names the missing starters when only some contracts exist", () => {
        expect(
            parityScope(
                CONTRACTS,
                existing(CONTRACTS["nest-setup"], CONTRACTS["go-setup"]),
            ),
        ).toStrictEqual({
            kind: "run",
            present: ["nest-setup", "go-setup"],
            missing: ["c#-setup", "python-setup", "java-setup"],
        });
    });

    it("runs with nothing missing when every contract exists", () => {
        expect(
            parityScope(CONTRACTS, existing(...Object.values(CONTRACTS))),
        ).toStrictEqual({
            kind: "run",
            present: Object.keys(CONTRACTS),
            missing: [],
        });
    });
});
