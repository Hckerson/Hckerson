import type { JsonSchema } from "./openapi-document.ts";

const REF_PREFIX = "#/components/schemas/";

export const refName = (ref: string): string => ref.slice(REF_PREFIX.length);

export const schemaConstName = (name: string): string =>
    `${name.charAt(0).toLowerCase()}${name.slice(1)}Schema`;

export const requestSchemaConstName = (name: string): string =>
    `${name.charAt(0).toLowerCase()}${name.slice(1)}RequestSchema`;

export interface ZodOptions {
    request: boolean;
    shared: ReadonlySet<string>;
}

const STRUCTURAL: ZodOptions = { request: false, shared: new Set() };

const REQUEST_FORMATS: Record<string, string> = {
    email: "z.email()",
    uuid: "z.uuid()",
    "date-time": "z.iso.datetime({ offset: true })",
};

const enumExpression = (values: (string | number)[]): string =>
    values.every((value) => typeof value === "string")
        ? `z.enum([${values.map((value) => JSON.stringify(value)).join(", ")}])`
        : `z.union([${values.map((value) => `z.literal(${JSON.stringify(value)})`).join(", ")}])`;

const bounds = (min: number | undefined, max: number | undefined): string =>
    `${min === undefined ? "" : `.min(${min})`}${max === undefined ? "" : `.max(${max})`}`;

const stringExpression = (schema: JsonSchema, options: ZodOptions): string => {
    const format = options.request
        ? REQUEST_FORMATS[schema.format ?? ""]
        : undefined;

    return `${format ?? "z.string()"}${bounds(schema.minLength, schema.maxLength)}`;
};

const referenceExpression = (ref: string, options: ZodOptions): string => {
    const name = refName(ref);

    return options.request && options.shared.has(name)
        ? requestSchemaConstName(name)
        : schemaConstName(name);
};

export const zodExpression = (
    schema: JsonSchema,
    options: ZodOptions = STRUCTURAL,
): string => {
    if (schema.$ref) return referenceExpression(schema.$ref, options);
    if (schema.enum) return enumExpression(schema.enum);

    switch (schema.type) {
        case "string":
            return stringExpression(schema, options);
        case "number":
        case "integer":
            return "z.number()";
        case "boolean":
            return "z.boolean()";
        case "array":
            return `z.array(${schema.items ? zodExpression(schema.items, options) : "z.unknown()"})${bounds(schema.minItems, schema.maxItems)}`;
        case "object":
            return objectExpression(schema, options);
        default:
            return "z.unknown()";
    }
};

const recordExpression = (
    values: true | JsonSchema,
    options: ZodOptions,
): string =>
    `z.record(z.string(), ${values === true ? "z.unknown()" : zodExpression(values, options)})`;

const objectExpression = (schema: JsonSchema, options: ZodOptions): string => {
    const { additionalProperties, properties } = schema;

    if (
        properties === undefined &&
        additionalProperties !== undefined &&
        additionalProperties !== false
    ) {
        return recordExpression(additionalProperties, options);
    }

    const required = new Set(schema.required ?? []);
    const entries = Object.entries(schema.properties ?? {})
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([property, value]) => {
            const nullable = value.nullable ? ".nullable()" : "";
            const optional = required.has(property) ? "" : ".optional()";

            return `${JSON.stringify(property)}: ${zodExpression(value, options)}${nullable}${optional},`;
        });

    return `z.object({${entries.join("")}})`;
};

const PRIMITIVE_TYPES: Record<string, string> = {
    string: "string",
    number: "number",
    integer: "number",
    boolean: "boolean",
};

export const typeExpression = (schema: JsonSchema): string => {
    if (schema.$ref) return refName(schema.$ref);

    if (schema.enum) {
        return schema.enum.map((value) => JSON.stringify(value)).join(" | ");
    }

    if (schema.type === "array") {
        return schema.items ? `${typeExpression(schema.items)}[]` : "unknown[]";
    }

    return PRIMITIVE_TYPES[schema.type ?? ""] ?? "unknown";
};

export const referencedSchemas = (schema: JsonSchema): string[] => {
    const found = schema.$ref ? [refName(schema.$ref)] : [];
    const children = [
        ...(schema.items ? [schema.items] : []),
        ...(schema.allOf ?? []),
        ...Object.values(schema.properties ?? {}),
        ...(typeof schema.additionalProperties === "object"
            ? [schema.additionalProperties]
            : []),
    ];

    return children.reduce(
        (names, child) => [...names, ...referencedSchemas(child)],
        found,
    );
};

export const orderByDependency = (
    schemas: Record<string, JsonSchema>,
): string[] => {
    const ordered: string[] = [];
    const visiting = new Set<string>();

    const visit = (name: string): void => {
        if (ordered.includes(name)) return;

        if (visiting.has(name)) {
            throw new Error(`circular schema reference through '${name}'`);
        }

        visiting.add(name);

        for (const dependency of referencedSchemas(
            schemas[name] ?? {},
        ).sort()) {
            if (schemas[dependency]) visit(dependency);
        }

        visiting.delete(name);
        ordered.push(name);
    };

    for (const name of Object.keys(schemas).sort()) visit(name);

    return ordered;
};

export const reachableSchemas = (
    roots: JsonSchema[],
    schemas: Record<string, JsonSchema>,
): Set<string> => {
    const reached = new Set<string>();
    const pending = roots.flatMap(referencedSchemas);

    for (let name = pending.pop(); name !== undefined; name = pending.pop()) {
        const schema = schemas[name];

        if (reached.has(name) || !schema) continue;

        reached.add(name);
        pending.push(...referencedSchemas(schema));
    }

    return reached;
};
