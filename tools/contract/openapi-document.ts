import { z } from "zod";

export interface JsonSchema {
    $ref?: string | undefined;
    type?: string | undefined;
    format?: string | undefined;
    enum?: (string | number)[] | undefined;
    items?: JsonSchema | undefined;
    properties?: Record<string, JsonSchema> | undefined;
    required?: string[] | undefined;
    nullable?: boolean | undefined;
    allOf?: JsonSchema[] | undefined;
    additionalProperties?: boolean | JsonSchema | undefined;
    minLength?: number | undefined;
    maxLength?: number | undefined;
    minItems?: number | undefined;
    maxItems?: number | undefined;
}

const jsonSchema: z.ZodType<JsonSchema> = z.lazy(() =>
    z.object({
        $ref: z.string().optional(),
        type: z.string().optional(),
        format: z.string().optional(),
        enum: z.array(z.union([z.string(), z.number()])).optional(),
        items: jsonSchema.optional(),
        properties: z.record(z.string(), jsonSchema).optional(),
        required: z.array(z.string()).optional(),
        nullable: z.boolean().optional(),
        allOf: z.array(jsonSchema).optional(),
        additionalProperties: z.union([z.boolean(), jsonSchema]).optional(),
        minLength: z.int().nonnegative().optional(),
        maxLength: z.int().nonnegative().optional(),
        minItems: z.int().nonnegative().optional(),
        maxItems: z.int().nonnegative().optional(),
    }),
);

const mediaType = z.object({ schema: jsonSchema.optional() });

const response = z.object({
    content: z.record(z.string(), mediaType).optional(),
});

const requestBody = z.object({
    content: z.record(z.string(), mediaType).optional(),
});

const parameter = z.object({
    name: z.string(),
    in: z.string(),
    required: z.boolean().optional(),
    schema: jsonSchema.optional(),
});

export type Parameter = z.infer<typeof parameter>;

const operation = z.object({
    operationId: z.string().optional(),
    parameters: z.array(parameter).optional(),
    requestBody: requestBody.optional(),
    responses: z.record(z.string(), response).optional(),
});

export type Operation = z.infer<typeof operation>;

export const openApiDocument = z.object({
    paths: z.record(z.string(), z.record(z.string(), operation)),
    components: z
        .object({ schemas: z.record(z.string(), jsonSchema).optional() })
        .optional(),
});

export type OpenApiDocument = z.infer<typeof openApiDocument>;
