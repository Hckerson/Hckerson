import { describe, expect, it } from "vitest";
import type { Site } from "./parse.ts";
import { parsePermanentBans } from "./ledger.ts";
import { readFileSync } from "node:fs";
import { type Addition, type Override, placeTopic, renderDirectory, renderDirectoryWithReport } from "./render.ts";

const site: Site = {
    description: "Animated parts",
    host: "a.dev",
    name: "A",
    subgroup: "components",
    topic: "Micro-interactions",
    url: "https://a.dev",
};

describe("renderDirectory", () => {
    it("adds a source's layers to its row", () => {
        const output = renderDirectory([site], ["components"], {
            A: { status: "vetted", layers: "3, micro" },
        });
        expect(output).toContain("| vetted | pagecraft (ui-sources); layers 3, micro |");
    });

    it("replaces a site's link with the override's url", () => {
        const output = renderDirectory([site], ["components"], {
            A: { status: "new", url: "https://github.com/a/a" },
        });
        expect(output).toContain("| [A](https://github.com/a/a) |");
        expect(output).not.toContain("(https://a.dev)");
    });

    it("bans a site by its overridden link", () => {
        const ledger = parsePermanentBans(
            "## Permanent ban\n\n| Source | Kind | Why | Date | Still to replace |\n| --- | --- | --- | --- | --- |\n| Other ([github.com/a/a](https://github.com/a/a)) | Package | x | 2026-12-31 | Nothing |\n",
        );
        const output = renderDirectory([site], ["components"], { A: { status: "new", url: "https://github.com/a/a" } }, [], ledger);
        expect(output).not.toContain("| [A]");
    });

    it("lists sources stealth.pm lacks in their own section, by name", () => {
        const output = renderDirectory([site], ["components"], {}, [
            { name: "Zed", url: "https://z.dev", kind: "registry", status: "vetted", layers: "9", description: "Bands" },
            { name: "Bee", url: "https://b.dev", kind: "registry", status: "vetted", layers: "12", description: "Chrome" },
        ]);
        const section = output.split("## Added outside Stealth (2)")[1] ?? "";
        expect(section.indexOf("[Bee]")).toBeLessThan(section.indexOf("[Zed]"));
        expect(section).toContain("| pagecraft (ui-sources); layers 9 | Bands |");
    });

    it("adds no section when there is nothing to add", () => {
        expect(renderDirectory([site], ["components"], {})).not.toContain("Added outside Stealth");
    });
    it("leaves banned and lint-banned sources out", () => {
        const output = renderDirectory([site], ["components"], { A: { status: "lint-banned" } }, [
            { name: "Zed", url: "https://z.dev", kind: "registry", status: "ledger: permanently banned (2026-12-12)", description: "Gone" },
        ]);
        expect(output).not.toContain("[A]");
        expect(output).not.toContain("Zed");
    });
    it("leaves out a source the ledger bans, by name or by its site, with no status change", () => {
        const ledger = parsePermanentBans(
            "## Permanent ban\n\n| Source | Kind | Why | Date | Still to replace |\n| --- | --- | --- | --- | --- |\n| a (`@a`, [a.dev](https://www.a.dev)) | Component registry | Owner | 2026-12-12 | Nothing |\n| Bee (`@bee`) | Component registry | Owner | 2026-12-12 | Nothing |",
        );
        const output = renderDirectory(
            [site, { ...site, name: "Kept", host: "k.dev", url: "https://k.dev" }],
            ["components"],
            {},
            [{ name: "Bee", url: "https://b.dev", kind: "registry", status: "vetted", description: "Chrome" }],
            ledger,
        );
        expect(output).not.toContain("[A]");
        expect(output).not.toContain("[Bee]");
        expect(output).toContain("[Kept]");
    });
    it("bans only the page a ledger row links with a path, never the rest of its host", () => {
        const ledger = parsePermanentBans(
            "## Permanent ban\n\n| Source | Kind | Why | Date | Still to replace |\n| --- | --- | --- | --- | --- |\n| Plus ([b.dev/plus](https://b.dev/plus)) | Library | Owner | 2026-12-31 | Nothing |\n",
        );
        const onB = (name: string, url: string): Site => ({ ...site, name, host: "b.dev", url });
        const output = renderDirectory(
            [onB("B", "https://b.dev"), onB("B Plus page", "https://b.dev/plus/templates")],
            ["components"],
            {},
            [],
            ledger,
        );
        expect(output).toContain("[B]");
        expect(output).not.toContain("[B Plus page]");
    });

    it("bans every page of a host a ledger row links with no path", () => {
        const ledger = parsePermanentBans(
            "## Permanent ban\n\n| Source | Kind | Why | Date | Still to replace |\n| --- | --- | --- | --- | --- |\n| Bee ([b.dev](https://b.dev)) | Library | Owner | 2026-12-31 | Nothing |\n",
        );
        const output = renderDirectory([{ ...site, name: "Docs", host: "b.dev", url: "https://b.dev/docs" }], ["components"], {}, [], ledger);
        expect(output).not.toContain("[Docs]");
    });

    it("bans only the repository a ledger row links on a shared code host, never the whole host", () => {
        const ledger = parsePermanentBans(
            "## Permanent ban\n\n| Source | Kind | Why | Date | Still to replace |\n| --- | --- | --- | --- | --- |\n| Paddle UI (`@paddle`, [github.com/PaddleHQ/paddle-ui](https://github.com/PaddleHQ/paddle-ui)) | Component registry | Owner | 2026-12-13 | Nothing |",
        );
        const onGithub = (name: string, url: string): Site => ({ ...site, name, host: "github.com", url });
        const output = renderDirectory(
            [
                onGithub("Paddle fork page", "https://github.com/PaddleHQ/paddle-ui/tree/main"),
                onGithub("Liveline", "https://github.com/benjitaylor/liveline"),
            ],
            ["components"],
            {},
            [],
            ledger,
        );
        expect(output).not.toContain("[Paddle fork page]");
        expect(output).toContain("[Liveline]");
    });

    it("renders a stealth topic under its alias", () => {
        const output = renderDirectory([site], ["components"], {});
        expect(output).toContain("### Motion components");
        expect(output).not.toContain("### Micro-interactions");
    });

    it("moves a site into another section when its override names a topic there", () => {
        const board: Site = { ...site, name: "Board", subgroup: "design", topic: "Whiteboards" };
        const output = renderDirectory([board], ["components", "design"], {
            Board: { status: "new", topic: "Data & canvases", niche: "Whiteboard canvases" },
        });
        const components = output.split("## [Design]")[0] ?? "";
        expect(components).toContain("### Data & canvases\n\n| Site |");
        expect(output).toContain("## [Design](https://www.stealth.pm/design)\n\nNo sites listed.");
        expect(output).toContain("- [Design](#design) (0)");
    });

    it("lists rows with no niche first, then each niche in declared order, names sorted", () => {
        const sites: Site[] = ["Zed", "Amp", "Kit", "Lab", "Lux"].map((name) => ({ ...site, name, url: `https://${name}.dev` }));
        const output = renderDirectory(sites, ["components"], {
            Zed: { status: "new", niche: "Motion kits" },
            Amp: { status: "new", niche: "Motion kits" },
            Lab: { status: "new", niche: "Control micro-interactions" },
            Lux: { status: "new", niche: "Control micro-interactions" },
        });
        const order = ["[Kit]", "#### Control micro-interactions", "[Lab]", "#### Motion kits", "[Amp]", "[Zed]"].map((mark) =>
            output.indexOf(mark),
        );
        expect(order.every((at) => at >= 0)).toBe(true);
        expect([...order].sort((a, b) => a - b)).toEqual(order);
    });

    it("fails on a topic topics.ts does not declare", () => {
        expect(() => renderDirectory([site], ["components"], { A: { status: "new", topic: "Nowhere" } })).toThrow(
            'topic "Nowhere" is not declared',
        );
    });

    it("fails on a niche its topic does not declare", () => {
        expect(() => renderDirectory([site], ["components"], { A: { status: "new", niche: "Hero effects" } })).toThrow(
            'niche "Hero effects" is not declared for topic "Motion components"',
        );
    });

    it("places an addition with a topic in that topic, marked as not on stealth.pm", () => {
        const output = renderDirectory([], ["components"], {}, [
            { name: "Kitbook", url: "https://kitbook.dev", kind: "registry", status: "new", description: "Blocks.", topic: "Blocks & sections", niche: "Marketing blocks" },
        ]);
        expect(output).toContain("### Blocks & sections\n\n| Site |");
        expect(output).toContain("| registry | new; not on stealth.pm |");
        expect(output).not.toContain("## Added outside Stealth");
    });

    it("renders no heading for a declared topic with no members", () => {
        const output = renderDirectory([site], ["components"], {});
        expect(output).not.toContain("### Page templates");
    });

    it("opens with a map of sections, topics and niches, each linked to its heading with its count", () => {
        const output = renderDirectory(
            [site, { ...site, name: "B", url: "https://b.dev" }, { ...site, name: "C", url: "https://c.dev" }],
            ["components"],
            { B: { status: "new", niche: "Loaders" }, C: { status: "new", niche: "Loaders" } },
        );
        expect(output).toContain("- [Components](#components) (3)\n  - [Motion components](#motion-components) (3)\n    - [Loaders](#loaders) (2)");
        expect(output).toContain("## [Components](https://www.stealth.pm/components)\n");
        expect(output).toContain("Listed: 3 sites.");
    });

    it("gives a site one full row and an Also here link in each other place it offers something for", () => {
        const output = renderDirectory([site], ["components"], {
            A: { status: "new", also: [{ topic: "Effects & backgrounds", niche: "Hero effects" }, { topic: "Data & canvases" }] },
        });
        expect(output.match(/\| \[A\]/g)).toHaveLength(1);
        expect(output).toContain("Animated parts Also in: [Effects & backgrounds](#effects--backgrounds), [Data & canvases](#data--canvases). |");
        expect(output).toContain("### Effects & backgrounds\n\nAlso here: [A](#motion-components).");
        expect(output).toContain("### Data & canvases\n\nAlso here: [A](#motion-components).");
        expect(output).toContain("- [Components](#components) (1)");
        expect(output).toContain("  - [Data & canvases](#data--canvases) (0, +1 also)");
    });

    it("fails when also names an undeclared place or repeats the main one", () => {
        expect(() => renderDirectory([site], ["components"], { A: { status: "new", also: [{ topic: "Nowhere" }] } })).toThrow(
            'topic "Nowhere" is not declared',
        );
        expect(() => renderDirectory([site], ["components"], { A: { status: "new", also: [{ topic: "Motion components" }] } })).toThrow(
            'also repeats its main place "Motion components"',
        );
    });

    it("points every map and cross-reference link at a heading that exists, numbering repeated names", () => {
        const board: Site = { ...site, name: "Board", subgroup: "design", topic: "Whiteboards", url: "https://board.dev" };
        const output = renderDirectory([site, board], ["components", "design"], {
            A: { status: "new", also: [{ topic: "Whiteboards" }] },
            Board: { status: "new", topic: "Data & canvases", niche: "Whiteboard canvases" },
        });
        const seen = new Map<string, number>();
        const anchors = new Set(
            [...output.matchAll(/^#{1,4} (.+)$/gm)].map(([, text]) => {
                const base = (text ?? "")
                    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
                    .toLowerCase()
                    .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, "")
                    .replaceAll(" ", "-");
                const count = seen.get(base) ?? 0;
                seen.set(base, count + 1);
                return count === 0 ? base : `${base}-${count}`;
            }),
        );
        const links = [...output.matchAll(/\]\(#([^)]*)\)/g)].map(([, anchor]) => anchor ?? "");
        expect(links.length).toBeGreaterThan(0);
        expect(links.filter((anchor) => !anchors.has(anchor))).toEqual([]);
    });

    it("folds a niche with fewer than two distinct sites into its topic and reports it", () => {
        const report = renderDirectoryWithReport([site, { ...site, name: "B", url: "https://b.dev" }], ["components"], {
            A: { status: "new", niche: "Loaders" },
            B: { status: "new", also: [{ topic: "Motion components", niche: "Motion kits" }] },
        });
        expect(report.text).not.toContain("#### Loaders");
        expect(report.text).not.toContain("#### Motion kits");
        expect(report.folded).toEqual(["Motion components › Motion kits", "Motion components › Loaders"]);
    });

    it("counts cross-references toward a niche's two distinct sites", () => {
        const report = renderDirectoryWithReport(
            [site, { ...site, name: "B", url: "https://b.dev", topic: "Effects & backgrounds" }],
            ["components"],
            { A: { status: "new", niche: "Loaders" }, B: { status: "new", also: [{ topic: "Motion components", niche: "Loaders" }] } },
        );
        expect(report.text).toContain("#### Loaders\n\n| Site |");
        expect(report.text).toContain("Also here: [B](#effects--backgrounds).");
        expect(report.folded).toEqual([]);
    });

    it("lists a site whose stealth.pm topic nothing maps under Unsorted and reports it, never failing the run", () => {
        const report = renderDirectoryWithReport([{ ...site, topic: "Brand-new stealth topic" }], ["components"], {});
        expect(report.text).toContain("## Unsorted\n");
        expect(report.text).toContain("- [Unsorted](#unsorted) (1)");
        expect(report.unsorted).toEqual(['A (stealth.pm topic "Brand-new stealth topic")']);
    });

    it("renders a section stealth.pm does not have as a plain heading", () => {
        expect(renderDirectory([site], ["components", "backstage"], {})).toContain("## Backstage\n\nNo sites listed.");
    });

    it("fails on evidence that is not a link or a checked date that is not a date", () => {
        expect(() => renderDirectory([site], ["components"], { A: { status: "new", evidence: "homepage" } })).toThrow("is not a link");
        expect(() =>
            renderDirectory([site], ["components"], { A: { status: "new", also: [{ topic: "Data & canvases", checked: "yesterday" }] } }),
        ).toThrow("is not a YYYY-MM-DD date");
    });

    it("places every real override and addition in a declared topic with valid proof", () => {
        const overrides = JSON.parse(readFileSync("tools/resource-directory/overrides.json", "utf8")) as Record<string, Override>;
        const additions = JSON.parse(readFileSync("tools/resource-directory/additions.json", "utf8")) as Addition[];
        const link = /^https?:\/\//;
        const date = /^\d{4}-\d{2}-\d{2}$/;
        const bad = [...Object.entries(overrides), ...additions.map((addition) => [addition.name, addition] as const)].flatMap(([name, entry]) => {
            const places = [...(entry.topic === undefined ? [] : [{ topic: entry.topic, niche: entry.niche }]), ...(entry.also ?? [])];
            const problems = places.flatMap((place) => {
                try {
                    placeTopic(name, place.topic, place.niche);
                    return [];
                } catch (error) {
                    return [String(error)];
                }
            });
            const proofs = [entry, ...(entry.also ?? [])].filter(
                (proof) => (proof.evidence !== undefined && !link.test(proof.evidence)) || (proof.checked !== undefined && !date.test(proof.checked)),
            );
            return [...problems, ...proofs.map(() => `${name}: bad proof`)];
        });
        expect(bad).toEqual([]);
    });

    it("renders a site stealth.pm lists on two pages once, from the earlier page, with the later page's topic as an also place", () => {
        const essay: Site = { ...site, name: "Ada", url: "https://ada.dev", subgroup: "learn", topic: "Essays & craft", host: "ada.dev" };
        const person: Site = { ...essay, url: "https://www.ada.dev/", subgroup: "people", topic: "Interaction & motion", description: "Motion" };
        const article: Site = { ...essay, name: "Ada on springs", url: "https://ada.dev/springs" };
        const output = renderDirectory([essay, article, person], ["learn", "people"], {});
        expect(output.match(/\| \[Ada\]/g)).toHaveLength(1);
        expect(output).toContain("Animated parts Also in: [Interaction & motion](#interaction--motion). |");
        expect(output).toContain("### Interaction & motion\n\nAlso here: [Ada](#essays--craft).");
        expect(output).toContain("| [Ada on springs](https://ada.dev/springs) |");
    });

    it("lets an override make the later page's topic the main place without repeating it as an also place", () => {
        const essay: Site = { ...site, name: "Ada", url: "https://ada.dev", subgroup: "learn", topic: "Essays & craft", host: "ada.dev" };
        const person: Site = { ...essay, subgroup: "people", topic: "Interaction & motion" };
        const output = renderDirectory([essay, person], ["learn", "people"], {
            Ada: { status: "new", topic: "Interaction & motion", also: [{ topic: "Essays & craft" }] },
        });
        expect(output).toContain("### Interaction & motion\n\n| Site |");
        expect(output).toContain("| person | new | reading for the owner | Animated parts Also in: [Essays & craft](#essays--craft). |");
    });
});

