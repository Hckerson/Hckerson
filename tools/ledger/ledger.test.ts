import { describe, expect, it } from "vitest";
import { hostOf, isInLedger, parsePermanentBans } from "./ledger.ts";

const table = (...rows: string[]) =>
    [
        "## Intro",
        "",
        "| Source | Kind | Why | Date | Still to replace |",
        "| --- | --- | --- | --- | --- |",
        "| Before (`@before`) | Registry | Not a ban | 2026-12-12 | Nothing |",
        "",
        "## Permanent ban",
        "",
        "| Source | Kind | Why | Date | Still to replace |",
        "| --- | --- | --- | --- | --- |",
        ...rows,
    ].join("\n");

const bans = parsePermanentBans(
    table(
        "| Taut UI (`@taut-ui`, [taut-ui.com](https://www.taut-ui.com)) | Registry | Owner | 2026-12-31 | Nothing |",
        "| Plus ([b.dev/plus](https://b.dev/plus/)) | Library | Owner | 2026-12-31 | Nothing |",
        "| Paddle UI ([github.com/PaddleHQ/paddle-ui](https://github.com/PaddleHQ/paddle-ui)) | Registry | Owner | 2026-12-13 | Nothing |",
        "| Bee | Library | Owner | 2026-12-31 | Nothing |",
    ),
);

describe("the permanent ban table", () => {
    it("reads names, namespaces and linked hosts from the ban section only", () => {
        expect([...bans.names]).toEqual(["taut ui", "plus", "paddle ui", "bee"]);
        expect([...bans.namespaces]).toEqual(["@taut-ui"]);
        expect([...bans.hosts]).toEqual(["taut-ui.com", "b.dev/plus", "github.com/paddlehq/paddle-ui"]);
    });

    it("returns nothing when the file has no ban section", () => {
        const empty = parsePermanentBans("# Ledger\n\nNo bans yet.");
        expect([empty.names.size, empty.hosts.size, empty.namespaces.size]).toEqual([0, 0, 0]);
    });
});

describe("a source checked against the ledger", () => {
    it.each([
        ["a banned name in any case", "  TAUT UI ", ""],
        ["a page on a whole banned host, with www", "", "https://www.taut-ui.com/r/button.json"],
        ["the banned path", "", "https://b.dev/plus"],
        ["a page under the banned path", "", "https://b.dev/plus/templates?x=1"],
        ["the banned repository and its pages", "", "https://github.com/PaddleHQ/paddle-ui/tree/main"],
    ])("bans %s", (_, name, url) => {
        expect(isInLedger(bans, name, url)).toBe(true);
    });

    it.each([
        ["another path on a path-banned host", "", "https://b.dev/docs"],
        ["a path that only starts with the banned one", "", "https://b.dev/plush"],
        ["another repository on a shared code host", "", "https://github.com/benjitaylor/liveline"],
        ["an unrelated host", "Kept", "https://k.dev"],
        ["a value that is not a link", "", "taut-ui.com"],
    ])("passes %s", (_, name, url) => {
        expect(isInLedger(bans, name, url)).toBe(false);
    });

    it("scopes a shared code host by owner and repository, and any other host whole", () => {
        expect(hostOf("https://github.com/Owner/Repo/blob/main/x.ts")).toBe("github.com/owner/repo");
        expect(hostOf("https://www.Example.dev/a/b")).toBe("example.dev");
        expect(hostOf("not a url")).toBe("");
    });
});
