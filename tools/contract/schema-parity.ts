import { routeKey } from "./generate-contract.ts";

export type Json =
    string | number | boolean | null | Json[] | { [key: string]: Json };

type JsonObject = { [key: string]: Json };

export interface IgnoredKeyword {
    keyword: string;
    scope: string;
    reason: string;
    applies: (node: JsonObject, context: Context) => boolean;
}

type Context = "schema" | "parameter";

const INTEGER_FORMATS = new Set(["int32", "int64"]);
const SCALAR_TYPES = new Set(["string", "number", "integer", "boolean"]);
const ABSENT = "absent";
const PRESENT = "present";
const PATH_SEPARATOR = ".";
const PARAMETER_KEYS = new Set(["name", "in"]);
const ADDITIONAL_PROPERTIES = "additionalProperties";

const isObject = (value: Json | undefined): value is JsonObject =>
    typeof value === "object" && value !== null && !Array.isArray(value);

const isParameter = (
    value: Json | undefined,
): value is JsonObject & { in: string; name: string } =>
    isObject(value) &&
    typeof value["in"] === "string" &&
    typeof value["name"] === "string";

const isPrimitive = (value: Json): boolean =>
    value === null || typeof value !== "object";

const scalarSchema = (schema: Json | undefined): boolean =>
    isObject(schema) &&
    ((typeof schema["type"] === "string" && SCALAR_TYPES.has(schema["type"])) ||
        Array.isArray(schema["enum"]));

export const IGNORED_KEYWORDS: IgnoredKeyword[] = [
    {
        keyword: "format",
        scope: "integer schemas whose format is int32 or int64",
        reason: "the storage width each language picks for a whole number; every client reads a JSON number either way",
        applies: (node) =>
            node["type"] === "integer" &&
            typeof node["format"] === "string" &&
            INTEGER_FORMATS.has(node["format"]),
    },
    {
        keyword: "example",
        scope: "everywhere",
        reason: "a sample value for the docs UI, never validated",
        applies: () => true,
    },
    {
        keyword: "examples",
        scope: "everywhere",
        reason: "sample values for the docs UI, never validated",
        applies: () => true,
    },
    {
        keyword: "explode",
        scope: "parameters whose schema is a scalar or an enum",
        reason: "explode only changes how arrays and objects serialise; a scalar reads the same either way",
        applies: (node, context) =>
            context === "parameter" && scalarSchema(node["schema"]),
    },
];

const DEFAULTS: Record<string, Json> = {
    nullable: false,
    deprecated: false,
    readOnly: false,
    writeOnly: false,
};

const ignored = (node: JsonObject, key: string, context: Context): boolean =>
    DEFAULTS[key] === node[key] ||
    IGNORED_KEYWORDS.some(
        (entry) => entry.keyword === key && entry.applies(node, context),
    );

const canonical = (key: string, child: Json): Json => {
    if (key === "required" && Array.isArray(child)) {
        return [...child].map(String).sort();
    }

    if (
        key === ADDITIONAL_PROPERTIES &&
        isObject(child) &&
        Object.keys(child).length === 0
    ) {
        return true;
    }

    return normalised(child);
};

export const normalised = (value: Json, context: Context = "schema"): Json => {
    if (Array.isArray(value)) return value.map((item) => normalised(item));
    if (!isObject(value)) return value;

    return Object.fromEntries(
        Object.entries(value)
            .filter(([key]) => !ignored(value, key, context))
            .map(([key, child]) => [key, canonical(key, child)]),
    );
};

const parameterFacet = (parameter: JsonObject): JsonObject => {
    const rest = Object.fromEntries(
        Object.entries(parameter).filter(([key]) => !PARAMETER_KEYS.has(key)),
    );
    const schema = isObject(rest["schema"]) ? { ...rest["schema"] } : undefined;
    const description = rest["description"] ?? schema?.["description"];

    if (schema && schema["description"] === description) {
        delete schema["description"];
    }

    return normalised(
        {
            ...rest,
            required: rest["required"] ?? false,
            ...(schema ? { schema } : {}),
            ...(description === undefined ? {} : { description }),
        },
        "parameter",
    ) as JsonObject;
};

const operationFacet = (operation: JsonObject): JsonObject => {
    const parameters = Array.isArray(operation["parameters"])
        ? operation["parameters"].filter(isParameter)
        : [];
    const requestBody = isObject(operation["requestBody"])
        ? normalised({
              required: false,
              ...operation["requestBody"],
          })
        : undefined;

    return {
        parameters: Object.fromEntries(
            parameters.map((parameter) => [
                `${parameter.in}:${parameter.name}`,
                parameterFacet(parameter),
            ]),
        ),
        ...(requestBody === undefined ? {} : { requestBody }),
    };
};

const operationName = (method: string, path: string, operation: JsonObject) =>
    typeof operation["operationId"] === "string"
        ? routeKey(operation["operationId"])
        : `${method.toUpperCase()} ${path}`;

export const comparableContract = (document: Json): JsonObject => {
    const root = isObject(document) ? document : {};
    const components = isObject(root["components"]) ? root["components"] : {};
    const schemas = isObject(components["schemas"])
        ? components["schemas"]
        : {};
    const paths = isObject(root["paths"]) ? root["paths"] : {};

    const operations = Object.entries(paths).flatMap(([path, methods]) =>
        isObject(methods)
            ? Object.entries(methods).flatMap(([method, operation]) =>
                  isObject(operation)
                      ? [
                            [
                                operationName(method, path, operation),
                                operationFacet(operation),
                            ] as const,
                        ]
                      : [],
              )
            : [],
    );

    return {
        schemas: normalised(schemas),
        operations: Object.fromEntries(operations),
    };
};

const isContainer = (value: Json | undefined): value is JsonObject | Json[] =>
    isObject(value) || (Array.isArray(value) && !value.every(isPrimitive));

const childOf = (value: JsonObject | Json[], key: string): Json | undefined =>
    Array.isArray(value) ? value[Number(key)] : value[key];

const shown = (value: Json | undefined): string =>
    value === undefined ? ABSENT : JSON.stringify(value);

const differences = (
    path: string[],
    values: [string, Json | undefined][],
): string[] => {
    const label = path.join(PATH_SEPARATOR);
    const line = (described: [string, string][]) =>
        `${label}: ${described.map(([backend, value]) => `${backend} ${value}`).join(" · ")}`;
    const present = values.filter(
        (entry): entry is [string, Json] => entry[1] !== undefined,
    );

    if (!present.every(([, value]) => isContainer(value))) {
        const described = values.map(([backend, value]): [string, string] => [
            backend,
            shown(value),
        ]);

        return new Set(described.map(([, value]) => value)).size <= 1
            ? []
            : [line(described)];
    }

    const missing =
        present.length === values.length
            ? []
            : [
                  line(
                      values.map(([backend, value]) => [
                          backend,
                          value === undefined ? ABSENT : PRESENT,
                      ]),
                  ),
              ];
    const keys = [
        ...new Set(
            present.flatMap(([, value]) => Object.keys(value as JsonObject)),
        ),
    ].sort();

    return [
        ...missing,
        ...keys.flatMap((key) =>
            differences(
                [...path, key],
                present.map(([backend, value]) => [
                    backend,
                    childOf(value as JsonObject | Json[], key),
                ]),
            ),
        ),
    ];
};

export const schemaDifferences = (backends: Record<string, Json>): string[] =>
    differences(
        [],
        Object.entries(backends).map(([backend, document]) => [
            backend,
            comparableContract(document),
        ]),
    );
