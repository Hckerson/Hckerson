import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { format, resolveConfig } from "prettier";
import {
    CONFORMANCE_CASES,
    conformanceDifferences,
} from "./conformance-cases.ts";
import { documentedErrorCodes, errorCodeDifferences } from "./error-codes.ts";
import { z } from "zod";
import { openApiDocument } from "./openapi-document.ts";
import { parityScope } from "./parity-scope.ts";
import { routesFile, schemaSides, schemasFile } from "./generate-contract.ts";
import { IGNORED_KEYWORDS, schemaDifferences } from "./schema-parity.ts";

const BACKEND_CONTRACT = "../backend/openapi.json";
const STARTER_CONTRACTS = {
    "nest-setup": "../nest-setup/openapi.json",
    "go-setup": "../../../go/go-setup/openapi.json",
    "c#-setup": "../../../c#/c#-setup/openapi.json",
    "python-setup": "../../../python/python-setup/openapi.json",
    "java-setup": "../../../java/java-setup/openapi.json",
};
const SOURCE = process.env.CONTRACT_SOURCE ?? BACKEND_CONTRACT;
const BACKENDS = Object.values(STARTER_CONTRACTS);

const missingSource = () =>
    [
        `${SOURCE} not found - regenerate it in the backend, or set CONTRACT_SOURCE to a backend openapi.json:`,
        ...Object.entries(STARTER_CONTRACTS).map(
            ([starter, path]) => `  ${starter}: ${path}`,
        ),
        "",
    ].join("\n");

const OUTPUT_DIR = "lib/contract";
const CHECK = process.argv.includes("--check");
const PARITY = process.argv.includes("--parity");

const formatted = async (path: string, source: string): Promise<string> => {
    const options = await resolveConfig(path);

    return format(source, { ...options, filepath: path });
};

const raw = (source: string) =>
    z.json().parse(JSON.parse(readFileSync(source, "utf8")));

const parsed = (source: string) => openApiDocument.parse(raw(source));

const generate = async (source: string) => {
    const document = parsed(source);
    const schemas = document.components?.schemas ?? {};
    const files: [string, string][] = [];

    const outputs: [string, string][] = [
        [
            `${OUTPUT_DIR}/schemas.ts`,
            schemasFile(schemas, schemaSides(document)),
        ],
        [`${OUTPUT_DIR}/routes.ts`, routesFile(document.paths)],
    ];
    for (const [path, content] of outputs) {
        files.push([path, await formatted(path, content)]);
    }

    return {
        files,
        summary: `${Object.keys(schemas).length} schemas, ${Object.keys(document.paths).length} routes`,
    };
};

const write = async (): Promise<void> => {
    if (!existsSync(SOURCE)) {
        process.stdout.write(missingSource());
        process.exit(1);
    }

    const { files, summary } = await generate(SOURCE);

    mkdirSync(OUTPUT_DIR, { recursive: true });
    for (const [path, output] of files) writeFileSync(path, output);

    process.stdout.write(`${OUTPUT_DIR}: ${summary} from ${SOURCE}\n`);
};

const presentBackends = () =>
    Object.entries(STARTER_CONTRACTS).filter(([, path]) => existsSync(path));

const schemasDiffer = (): boolean => {
    const present = presentBackends();
    const differences = schemaDifferences(
        Object.fromEntries(
            present.map(([starter, path]) => [starter, raw(path)]),
        ),
    );

    process.stdout.write(
        differences.length === 0
            ? `schemas, request bodies and parameters: match across ${present.map(([starter]) => starter).join(", ")} (ignoring ${IGNORED_KEYWORDS.map(({ keyword }) => keyword).join(", ")})\n`
            : [
                  "schemas, request bodies or parameters differ (path: backend value):",
                  ...differences.map((line) => `  ${line}`),
                  "",
              ].join("\n"),
    );

    return differences.length > 0;
};

const errorCodesDiffer = (): boolean => {
    const present = presentBackends();
    const differences = errorCodeDifferences(
        Object.fromEntries(
            present.map(([starter, path]) => [
                starter,
                documentedErrorCodes(parsed(path)),
            ]),
        ),
    );

    process.stdout.write(
        differences.length === 0
            ? `documented error codes: match across ${present.map(([starter]) => starter).join(", ")}\n`
            : [
                  "documented error codes differ per operation:",
                  ...differences.map((line) => `  ${line}`),
                  "",
              ].join("\n"),
    );

    return differences.length > 0;
};

const conformanceCasesDiffer = (): boolean => {
    const copies = Object.fromEntries(
        Object.entries(STARTER_CONTRACTS).map(([starter, contract]) => {
            const path = join(dirname(contract), CONFORMANCE_CASES);

            return [
                starter,
                existsSync(path) ? readFileSync(path, "utf8") : undefined,
            ];
        }),
    );
    const differences = conformanceDifferences(copies);

    process.stdout.write(
        differences.length === 0
            ? `${CONFORMANCE_CASES}: identical across ${Object.keys(copies).join(", ")}\n`
            : [
                  `${CONFORMANCE_CASES} differs between backends:`,
                  ...differences.map((line) => `  ${line}`),
                  "",
              ].join("\n"),
    );

    return differences.length > 0;
};

const check = async (sources: string[]): Promise<void> => {
    const scope = PARITY
        ? parityScope(STARTER_CONTRACTS, existsSync)
        : undefined;

    if (scope?.kind === "starter-only") {
        process.stdout.write(`${scope.message}\n`);
        process.exit(1);
    }

    let stale = false;

    for (const source of sources) {
        if (!existsSync(source)) {
            stale = true;
            process.stdout.write(
                source === SOURCE && !PARITY
                    ? missingSource()
                    : `${source} not found - generate it in that backend first\n`,
            );
            continue;
        }

        const differing = (await generate(source)).files
            .filter(
                ([path, output]) =>
                    (existsSync(path) ? readFileSync(path, "utf8") : "") !==
                    output,
            )
            .map(([path]) => path);

        stale ||= differing.length > 0;
        process.stdout.write(
            differing.length === 0
                ? `${source}: matches ${OUTPUT_DIR}\n`
                : `${source}: differs in ${differing.join(", ")}\n`,
        );
    }

    if (stale) {
        process.stderr.write(
            "run pnpm contract after changing a backend DTO; if only one backend differs, the backends have drifted apart\n",
        );
    }

    const errorCodesDrifted = PARITY && errorCodesDiffer();

    if (errorCodesDrifted) {
        process.stderr.write(
            "the backends document different non-2xx status codes for the same operation; align the error responses each backend declares\n",
        );
    }

    const schemasDrifted = PARITY && schemasDiffer();

    if (schemasDrifted) {
        process.stderr.write(
            "the backends publish different keywords for the same schema, request body or parameter; fix the backend whose DTO annotations differ, then regenerate its openapi.json\n",
        );
    }

    const casesDrifted = PARITY && conformanceCasesDiffer();

    if (casesDrifted) {
        process.stderr.write(
            "every backend must hold the same shared validation case list; copy the changed file into every backend and rerun its e2e or integration suite\n",
        );
    }

    if (stale || errorCodesDrifted || schemasDrifted || casesDrifted)
        process.exit(1);
};

void (CHECK || PARITY ? check(PARITY ? BACKENDS : [SOURCE]) : write());
