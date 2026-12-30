import { describe, expect, it } from "vitest";
import {
    IGNORED_KEYWORDS,
    type Json,
    comparableContract,
    normalised,
    schemaDifferences,
} from "./schema-parity";

const documentWith = (
    schemas: Record<string, Json>,
    operation: Record<string, Json> = {},
): Json => ({
    paths: {
        "/api/users": {
            post: { operationId: "UsersController_create", ...operation },
        },
    },
    components: { schemas },
});

const user = (email: Record<string, Json>): Json =>
    documentWith({
        CreateUserDto: {
            type: "object",
            properties: { email: { type: "string", ...email } },
            required: ["email"],
        },
    });

describe("normalised", () => {
    it("drops each ignored keyword and nothing else", () => {
        expect(
            normalised({
                type: "integer",
                format: "int32",
                minimum: 1,
                example: 3,
                examples: [3],
            }),
        ).toEqual({ type: "integer", minimum: 1 });
    });

    it("keeps formats that are not integer widths", () => {
        expect(normalised({ type: "string", format: "int32" })).toEqual({
            type: "string",
            format: "int32",
        });
        expect(normalised({ type: "integer", format: "uint8" })).toEqual({
            type: "integer",
            format: "uint8",
        });
    });

    it("treats a keyword at its OpenAPI default as absent", () => {
        expect(normalised({ type: "string", nullable: false })).toEqual({
            type: "string",
        });
        expect(normalised({ type: "string", nullable: true })).toEqual({
            type: "string",
            nullable: true,
        });
    });

    it("sorts required and reads an empty additionalProperties as true", () => {
        expect(
            normalised({
                type: "object",
                required: ["b", "a"],
                additionalProperties: {},
            }),
        ).toEqual({
            type: "object",
            required: ["a", "b"],
            additionalProperties: true,
        });
    });

    it("documents a reason for every ignored keyword", () => {
        for (const entry of IGNORED_KEYWORDS) {
            expect(entry.reason.length).toBeGreaterThan(0);
        }
    });
});

describe("comparableContract", () => {
    it("treats a description on the parameter or on its schema as one", () => {
        const onParameter = comparableContract(
            documentWith(
                {},
                {
                    parameters: [
                        {
                            name: "limit",
                            in: "query",
                            description: "How many.",
                            schema: { type: "integer" },
                        },
                    ],
                },
            ),
        );
        const onSchema = comparableContract(
            documentWith(
                {},
                {
                    parameters: [
                        {
                            name: "limit",
                            in: "query",
                            required: false,
                            explode: false,
                            schema: {
                                type: "integer",
                                description: "How many.",
                            },
                        },
                    ],
                },
            ),
        );

        expect(onSchema).toEqual(onParameter);
    });

    it("keeps explode on an array parameter, where it changes the wire", () => {
        const contract = comparableContract(
            documentWith(
                {},
                {
                    parameters: [
                        {
                            name: "ids",
                            in: "query",
                            explode: false,
                            schema: {
                                type: "array",
                                items: { type: "string" },
                            },
                        },
                    ],
                },
            ),
        );

        expect(JSON.stringify(contract)).toContain('"explode":false');
    });

    it("keys operations by route name and reads the request body", () => {
        const contract = comparableContract(
            documentWith(
                {},
                {
                    requestBody: {
                        content: {
                            "application/json": {
                                schema: { $ref: "#/components/schemas/X" },
                            },
                        },
                    },
                },
            ),
        );

        expect(contract["operations"]).toEqual({
            usersCreate: {
                parameters: {},
                requestBody: {
                    required: false,
                    content: {
                        "application/json": {
                            schema: { $ref: "#/components/schemas/X" },
                        },
                    },
                },
            },
        });
    });
});

describe("schemaDifferences", () => {
    it("matches backends that differ only in ignored keywords and key order", () => {
        expect(
            schemaDifferences({
                nest: user({ format: "email", example: "a@b.co" }),
                go: user({ format: "email" }),
            }),
        ).toEqual([]);
    });

    it("names the backend, the path and the keyword that drifted", () => {
        expect(
            schemaDifferences({
                nest: user({}),
                go: user({ format: "email" }),
                csharp: user({ format: "email" }),
            }),
        ).toEqual([
            'schemas.CreateUserDto.properties.email.format: nest absent · go "email" · csharp "email"',
        ]);
    });

    it("reports a missing schema once instead of once per keyword", () => {
        expect(
            schemaDifferences({
                nest: documentWith({}),
                go: documentWith({ Extra: { type: "object" } }),
            }),
        ).toEqual(["schemas.Extra: nest absent · go present"]);
    });

    it("compares descriptions", () => {
        expect(
            schemaDifferences({
                nest: user({ description: "Sign-in address." }),
                go: user({}),
            }),
        ).toEqual([
            'schemas.CreateUserDto.properties.email.description: nest "Sign-in address." · go absent',
        ]);
    });

    it("compares a parameter's every keyword", () => {
        const page = (schema: Json): Json =>
            documentWith(
                {},
                { parameters: [{ name: "offset", in: "query", schema }] },
            );

        expect(
            schemaDifferences({
                nest: page({ type: "integer", minimum: 0 }),
                java: page({ type: "integer", minimum: 0, nullable: true }),
            }),
        ).toEqual([
            "operations.usersCreate.parameters.query:offset.schema.nullable: nest absent · java true",
        ]);
    });
});
