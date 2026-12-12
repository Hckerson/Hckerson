import { describe, expect, it } from "vitest";
import type { Site } from "./parse.ts";
import { renderDirectory } from "./render.ts";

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
        expect(output).toContain("| vetted | pagecraft (ui-sources), stagecraft; layers 3, micro |");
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
});
