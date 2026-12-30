import { join } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

const TSCONFIG = join(process.cwd(), "tsconfig.json");

const STRICT_FAMILY = [
    "noImplicitAny",
    "noImplicitThis",
    "strictNullChecks",
    "strictFunctionTypes",
    "strictBindCallApply",
    "strictPropertyInitialization",
    "strictBuiltinIteratorReturn",
    "useUnknownInCatchVariables",
    "alwaysStrict",
] as const;

const REQUIRED: Record<string, boolean> = {
    strict: true,
    noUncheckedIndexedAccess: true,
    exactOptionalPropertyTypes: true,
    noImplicitOverride: true,
    noImplicitReturns: true,
    noFallthroughCasesInSwitch: true,
    noPropertyAccessFromIndexSignature: true,
    verbatimModuleSyntax: true,
    erasableSyntaxOnly: true,
    allowUnreachableCode: false,
    allowUnusedLabels: false,
};

const resolvedOptions = (): Record<string, unknown> => {
    const parsed = ts.getParsedCommandLineOfConfigFile(
        TSCONFIG,
        {},
        {
            ...ts.sys,
            onUnRecoverableConfigFileDiagnostic: (diagnostic) => {
                throw new Error(
                    ts.flattenDiagnosticMessageText(
                        diagnostic.messageText,
                        "\n",
                    ),
                );
            },
        },
    );
    if (!parsed) throw new Error("tsconfig.json could not be read");
    return Object.fromEntries(Object.entries(parsed.options));
};

describe("tsconfig strictness", () => {
    const options = resolvedOptions();

    it("keeps every required flag at its required value", () => {
        const drifted = Object.entries(REQUIRED)
            .filter(([flag, value]) => options[flag] !== value)
            .map(([flag, value]) => `${flag} must be ${String(value)}`);
        expect(drifted).toEqual([]);
    });

    it("never switches off a flag that strict turns on", () => {
        const loosened = STRICT_FAMILY.filter(
            (flag) => options[flag] === false,
        );
        expect(loosened).toEqual([]);
    });
});
