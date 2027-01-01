import { describe, expect, it } from "vitest";
import { hashTitle, judge, renderReport, titleOf } from "./revisit.ts";

const site = { name: "A", url: "https://www.a.dev", checked: "2026-12-31" };
const ok = { status: 200, finalUrl: "https://a.dev/", title: "A" };

describe("revisit", () => {
    it("reads og:title before the title tag and decodes entities", () => {
        expect(titleOf('<title>Tag</title><meta property="og:title" content="Og &amp; more">')).toBe("Og & more");
        expect(titleOf("<title>\n  Just   tag </title>")).toBe("Just tag");
        expect(titleOf("<p>none</p>")).toBe("");
    });

    it("flags nothing for a live link on the same host with the same title, checked recently", () => {
        expect(judge(site, ok, { host: "a.dev", titleHash: hashTitle("A"), status: 200 }, "2027-01-01")).toBeUndefined();
    });

    it("flags a failed load, a move to another host and a changed title", () => {
        expect(judge(site, { status: 0, finalUrl: site.url, title: "", error: "timeout" }, undefined, "2027-01-01")?.flags).toEqual(["down"]);
        expect(judge(site, { ...ok, finalUrl: "https://b.dev/a" }, undefined, "2027-01-01")).toMatchObject({ flags: ["moved"], detail: "now https://b.dev/a" });
        expect(judge(site, { ...ok, title: "B" }, { host: "a.dev", titleHash: hashTitle("A"), status: 200 }, "2027-01-01")?.flags).toEqual(["title"]);
    });

    it("flags a site refusing automated reads as blocked, not down", () => {
        expect(judge(site, { ...ok, status: 403 }, undefined, "2027-01-01")).toMatchObject({ flags: ["blocked"], detail: "HTTP 403" });
        expect(judge(site, { ...ok, status: 429 }, undefined, "2027-01-01")?.flags).toEqual(["blocked"]);
        expect(judge(site, { ...ok, status: 404 }, undefined, "2027-01-01")?.flags).toEqual(["down"]);
    });

    it("flags a place never checked or checked more than 180 days ago", () => {
        expect(judge({ name: "A", url: site.url }, ok, undefined, "2027-01-01")?.flags).toEqual(["unchecked"]);
        expect(judge(site, ok, undefined, "2027-07-01")?.flags).toEqual(["stale"]);
        expect(judge(site, ok, undefined, "2027-06-29")).toBeUndefined();
    });

    it("writes a dated report with a tally per flag, sites sorted by name", () => {
        const text = renderReport("2027-01-01", 3, [
            { name: "Zed", url: "https://z.dev", flags: ["down"], detail: "HTTP 404" },
            { name: "Amp", url: "https://a.dev", flags: ["moved", "title"], detail: "now https://b.dev" },
        ]);
        expect(text).toContain("# Resource directory revisit (2027-01-01)");
        expect(text).toContain("Checked 3 listed links; 2 flagged (down 1, blocked 0, moved 1, title 1, stale 0, unchecked 0).");
        expect(text.indexOf("[Amp]")).toBeLessThan(text.indexOf("[Zed]"));
    });
});
