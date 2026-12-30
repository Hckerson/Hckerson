import { describe, expect, it } from "vitest";
import { documentedErrorCodes, errorCodeDifferences } from "./error-codes";
import { openApiDocument } from "./openapi-document";

const documentWith = (
    operations: Record<string, Record<string, string[]>>,
): ReturnType<typeof openApiDocument.parse> =>
    openApiDocument.parse({
        paths: Object.fromEntries(
            Object.entries(operations).map(([path, byOperation]) => [
                path,
                Object.fromEntries(
                    Object.entries(byOperation).map(
                        ([operationId, statuses], index) => [
                            index === 0 ? "get" : "post",
                            {
                                operationId,
                                responses: Object.fromEntries(
                                    statuses.map((status) => [status, {}]),
                                ),
                            },
                        ],
                    ),
                ),
            ]),
        ),
    });

describe("documentedErrorCodes", () => {
    it("keeps only non-2xx status codes, sorted, keyed by route name", () => {
        const codes = documentedErrorCodes(
            documentWith({
                "/users/{id}": {
                    UsersController_findOne: ["404", "200", "401", "default"],
                },
            }),
        );

        expect([...codes]).toEqual([["usersFindOne", ["401", "404"]]]);
    });

    it("keeps range codes and normalises their case", () => {
        const codes = documentedErrorCodes(
            documentWith({ "/health": { Health_check: ["200", "5xx"] } }),
        );

        expect(codes.get("healthCheck")).toEqual(["5XX"]);
    });
});

describe("errorCodeDifferences", () => {
    it("matches Nest-style and Go-style ids for the same operation", () => {
        expect(
            errorCodeDifferences({
                nest: documentedErrorCodes(
                    documentWith({
                        "/auth/login": { AuthController_login: ["200", "401"] },
                    }),
                ),
                go: documentedErrorCodes(
                    documentWith({
                        "/auth/login": { Auth_login: ["401", "200"] },
                    }),
                ),
            }),
        ).toEqual([]);
    });

    it("reports each backend's codes when they differ", () => {
        expect(
            errorCodeDifferences({
                nest: new Map([["authLogin", ["401"]]]),
                go: new Map([["authLogin", ["401", "422"]]]),
                csharp: new Map(),
            }),
        ).toEqual(["authLogin: nest [401] · go [401, 422] · csharp absent"]);
    });

    it("treats an operation with no error codes as an empty list, not absent", () => {
        expect(
            errorCodeDifferences({
                nest: new Map([["healthCheck", []]]),
                go: new Map([["healthCheck", []]]),
            }),
        ).toEqual([]);
    });
});
