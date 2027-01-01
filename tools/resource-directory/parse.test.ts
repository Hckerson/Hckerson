import { describe, expect, it } from "vitest";
import { hostOf, linkKey, parseSites, UNMATCHED_PERSON } from "./parse.ts";

const page = (items: unknown[]) =>
    `<script type="application/ld+json">${JSON.stringify({
        "@type": "ItemList",
        itemListElement: items.map((item, position) => ({ item, position })),
    })}</script>`;

const site = (name: string, url: string, topic = "Micro-interactions") => ({
    "@type": "SoftwareApplication",
    applicationCategory: topic,
    description: `${name} description`,
    name,
    url,
});

describe("parseSites", () => {
    it("reads every listed site with its topic", () => {
        const sites = parseSites(
            page([site("Animata", "https://animata.design"), site("Vaul", "https://vaul.emilkowal.ski", "Headless primitives")]),
            "components",
        );
        expect(sites.map((s) => [s.name, s.topic, s.subgroup])).toEqual([
            ["Animata", "Micro-interactions", "components"],
            ["Vaul", "Headless primitives", "components"],
        ]);
    });

    it("drops stealth.pm's own pages and duplicates", () => {
        const sites = parseSites(
            page([site("Self", "https://www.stealth.pm/ui"), site("A", "https://a.dev"), site("A", "https://a.dev")]),
            "components",
        );
        expect(sites.map((s) => s.name)).toEqual(["A"]);
    });

    it("skips broken blocks", () => {
        expect(parseSites('<script type="application/ld+json">{oops</script>', "look")).toEqual([]);
    });
});

describe("hostOf", () => {
    it("strips www", () => {
        expect(hostOf("https://www.assistant-ui.com/docs")).toBe("assistant-ui.com");
    });

    it("reads people into the group whose section links them, never by where a name appears", () => {
        const person = (name: string, url: string) => ({ "@type": "Person", name, url, knowsAbout: `${name} craft` });
        const html = [
            `<script type="application/ld+json">${JSON.stringify([
                person("Ada", "https://ada.dev"),
                person("Bo", "https://www.bo.io/"),
                person("Cy", "https://cy.dev"),
                person("Dee", "https://dee.dev"),
            ])}</script>`,
            '<section id="motion" aria-labelledby="motion-h"><h2 id="motion-h">Interaction &amp; motion</h2><a href="https://ada.dev/?ref=stealth.pm">Ada</a><a href="https://bo.io?ref=stealth.pm">Bo</a></section>',
            '<section id="css" aria-labelledby="css-h"><h2 id="css-h">CSS &amp; layout</h2><a href="https://cy.dev/?ref=stealth.pm">Cy</a></section>',
            '<script>self.__next_f.push(["Ada","Bo","Cy","Dee"])</script>',
        ].join("");
        expect(parseSites(html, "people").map((site) => [site.name, site.topic, site.description])).toEqual([
            ["Ada", "Interaction & motion", "Ada craft"],
            ["Bo", "Interaction & motion", "Bo craft"],
            ["Cy", "CSS & layout", "Cy craft"],
            ["Dee", UNMATCHED_PERSON, "Dee craft"],
        ]);
    });

    it("keys a link by host and path, ignoring www, query, fragment and a trailing slash", () => {
        expect(linkKey("https://www.Ada.dev/notes/?ref=stealth.pm#top")).toBe("ada.dev/notes");
        expect(linkKey("https://ada.dev")).toBe(linkKey("https://ada.dev/"));
        expect(linkKey("https://ada.dev/notes")).not.toBe(linkKey("https://ada.dev"));
    });
});

