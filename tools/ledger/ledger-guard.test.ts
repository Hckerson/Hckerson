import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
    isInLedger,
    type LedgerBans,
    parsePermanentBans,
} from "../resource-directory/ledger.ts";

const LEDGER_PATH = "docs/source-ledger.md";
const SOURCES_PATH = "docs/component-sources.md";
const hasLedger = existsSync(LEDGER_PATH);
const bans = hasLedger
    ? parsePermanentBans(readFileSync(LEDGER_PATH, "utf8"))
    : {
          names: new Set<string>(),
          hosts: new Set<string>(),
          namespaces: new Set<string>(),
      };

const isBanned = (source: string) => {
    const value = source.trim().toLowerCase();
    return (
        bans.namespaces.has(value) ||
        isInLedger(bans, value, value)
    );
};

const LINK = /\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)/g;
const URL_TOKEN = /https?:\/\/[^\s"'`)\]|,]+/g;
const HOST_TOKEN =
    /(?<![\w@./:-])(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s"'`)\]|,]*)?/gi;
const NAMESPACE = /@[a-z0-9-]+/gi;

const trimEnd = (value: string) => value.replace(/[.]+$/, "");

const sourcesIn = (text: string) => {
    const links = [...text.matchAll(LINK)];
    const plain = text.replace(LINK, " ");
    const urls = (plain.match(URL_TOKEN) ?? []).map(trimEnd);
    const bare = plain.replace(URL_TOKEN, " ");
    return {
        names: [
            ...links.map(([, label]) => label ?? ""),
            ...bare.split(/[,|]/),
        ]
            .map((name) => name.replaceAll("`", "").trim().toLowerCase())
            .filter(Boolean),
        urls: [
            ...links.map(([, , url]) => url ?? ""),
            ...urls,
            ...(bare.match(HOST_TOKEN) ?? []).map(
                (found) => `https://${trimEnd(found)}`,
            ),
        ],
        namespaces: (bare.match(NAMESPACE) ?? []).map((found) =>
            found.toLowerCase(),
        ),
    };
};

const bannedIn = (ledger: LedgerBans, text: string) => {
    const { names, urls, namespaces } = sourcesIn(text);
    return [
        ...namespaces.filter((found) => ledger.namespaces.has(found)),
        ...urls.filter((url) => isInLedger(ledger, "", url)),
        ...names.filter((name) => isInLedger(ledger, name, "")),
    ];
};

const filesUnder = (dir: string): string[] =>
    existsSync(dir)
        ? readdirSync(dir).flatMap((entry) => {
              const path = join(dir, entry);
              return statSync(path).isDirectory() ? filesUnder(path) : [path];
          })
        : [];

const recordedSources = () =>
    existsSync(SOURCES_PATH)
        ? readFileSync(SOURCES_PATH, "utf8")
              .split("\n")
              .filter(
                  (line) =>
                      line.startsWith("| ") &&
                      !line.startsWith("| File") &&
                      !line.startsWith("| ---"),
              )
              .map((line) => ({
                  file: line.split("|")[1]?.trim() ?? "",
                  source: line.split("|")[2]?.trim() ?? "",
              }))
        : [];

describe("a source cell is read in every form a row uses", () => {
    const ledger = parsePermanentBans(
        [
            "## Permanent ban",
            "",
            "| Source | Kind | Why | Date | Still to replace |",
            "| --- | --- | --- | --- | --- |",
            "| Taut UI (`@taut-ui`, [taut-ui.com](https://taut-ui.com)) | Registry | x | 2026-12-31 | x |",
            "| Kit Docs ([kit.dev/docs/components/radix](https://kit.dev/docs/components/radix)) | Registry | x | 2026-12-31 | x |",
            "| Lone (`@lone`, [github.com/lone/ui](https://github.com/lone/ui)) | Registry | x | 2026-12-31 | x |",
        ].join("\n"),
    );

    it.each([
        ["a markdown link", "[button](https://taut-ui.com/r/button), MIT"],
        ["a bare URL", "https://taut-ui.com/r/button.json, MIT"],
        ["a bare host and path", "taut-ui.com/r/button, MIT"],
        ["a bare host", "www.taut-ui.com, MIT"],
        ["a namespace in code", "`@taut-ui`, MIT"],
        ["a bare namespace", "@taut-ui/button, MIT"],
        ["the source's name", "Taut UI, MIT"],
        ["a linked name", "[Taut UI](https://example.com/taut), MIT"],
        ["a banned path", "kit.dev/docs/components/radix/button, MIT"],
        ["a shared code host repo", "github.com/lone/ui/tree/main, MIT"],
    ])("catches %s", (_, cell) => {
        expect(bannedIn(ledger, cell)).not.toEqual([]);
    });

    it.each([
        ["own code", "own"],
        ["an allowed registry", "`@cubby-ui`, [cubby-ui.dev](https://www.cubby-ui.dev), MIT"],
        ["another path on a path-banned host", "kit.dev/docs/components/base/button, MIT"],
        ["another repo on a shared code host", "https://github.com/other/ui, MIT"],
        ["a file name", "`query-provider.tsx`"],
    ])("passes %s", (_, cell) => {
        expect(bannedIn(ledger, cell)).toEqual([]);
    });
});

describe.skipIf(!hasLedger)("the source ledger guards what lands", () => {
    it.skipIf(!existsSync("components.json"))(
        "configures no banned registry in components.json",
        () => {
            const { registries = {} } = JSON.parse(
                readFileSync("components.json", "utf8"),
            ) as {
                registries?: Record<string, string | { url: string }>;
            };
            const banned = Object.entries(registries).filter(
                ([namespace, target]) =>
                    [
                        namespace,
                        typeof target === "string" ? target : target.url,
                    ].some(isBanned),
            );
            expect(banned.map(([namespace]) => namespace)).toEqual([]);
        },
    );

    it("records no component as landed from a banned source", () => {
        const banned = recordedSources().filter(
            ({ source }) => bannedIn(bans, source).length > 0,
        );
        expect(banned).toEqual([]);
    });

    it("leaves no banned registry address in component code", () => {
        const hits = filesUnder("components").filter((file) =>
            [
                ...readFileSync(file, "utf8").matchAll(
                    /https?:\/\/[^\s"'`)]+/g,
                ),
            ].some(([url]) => isInLedger(bans, "", url)),
        );
        expect(hits).toEqual([]);
    });
});
