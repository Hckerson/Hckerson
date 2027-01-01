import { describe, expect, it } from "vitest";
import { describeRequestError } from "@/lib/log/request-error";

const request = { path: "/work", method: "GET" };
const context = { routePath: "/work", routeType: "render" };

describe("describeRequestError", () => {
    it("keeps the digest, the error name and the route, never the message", () => {
        const error = Object.assign(new TypeError("secret detail"), {
            digest: "123",
        });
        const fields = describeRequestError(error, request, context);

        expect(fields).toEqual({
            digest: "123",
            name: "TypeError",
            path: "/work",
            method: "GET",
            routePath: "/work",
            routeType: "render",
        });
        expect(JSON.stringify(fields)).not.toContain("secret detail");
    });

    it("handles a thrown value that is not an Error", () => {
        expect(describeRequestError("boom", request, context)).toMatchObject({
            digest: undefined,
            name: "string",
        });
    });
});
