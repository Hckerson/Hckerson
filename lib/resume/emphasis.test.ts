import { describe, expect, it } from "vitest";
import { decodeEntities, parseEmphasis } from "@/lib/resume/emphasis";

describe("parseEmphasis", () => {
    it("parses bold and code spans alongside plain text", () => {
        expect(
            parseEmphasis(
                "Added <b>absolute cap</b> and <code>max_age</code>.",
            ),
        ).toEqual([
            { type: "text", value: "Added " },
            { type: "bold", value: "absolute cap" },
            { type: "text", value: " and " },
            { type: "code", value: "max_age" },
            { type: "text", value: "." },
        ]);
    });

    it("decodes safe HTML entities", () => {
        expect(decodeEntities("Data Structures &amp; Algorithms")).toBe(
            "Data Structures & Algorithms",
        );
        expect(parseEmphasis("CSP &amp; CSRF")).toEqual([
            { type: "text", value: "CSP & CSRF" },
        ]);
    });

    it("strips disallowed HTML tags instead of passing raw markup through", () => {
        expect(
            parseEmphasis('Hello <script>alert("x")</script><b>world</b>'),
        ).toEqual([
            { type: "text", value: 'Hello alert("x")' },
            { type: "bold", value: "world" },
        ]);
    });

    it("returns an empty array for empty input", () => {
        expect(parseEmphasis("")).toEqual([]);
    });
});
