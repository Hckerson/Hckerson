import { starter } from "./tools/eslint";
import type { ConfigArray } from "typescript-eslint";
import nextTs from "eslint-config-next/typescript";
import nextVitals from "eslint-config-next/core-web-vitals";
import { defineConfig, globalIgnores } from "eslint/config";

const TRANSPORT_MODULE = "@/lib/api-client";
const MAX_FILE_LINES = 200;

const GENERATED = "lib/contract/**";
const VIEWS = ["app/**/*.{ts,tsx}", "components/**/*.{ts,tsx}"];
const SOURCE = [...VIEWS, "lib/**/*.{ts,tsx}"];
const ROUTES = ["app/**/page.tsx"];
const COMPONENTS = ["components/**/*.tsx"];
const PRIMITIVES = ["components/ui/**/*.tsx"];
const TESTS = ["**/*.test.ts", "e2e/**/*.ts"];

type RestrictedPath = { name: string; importNames?: string[]; message: string };

type RestrictedImports = [
    "error",
    {
        paths: RestrictedPath[];
        patterns: { group: string[]; message: string }[];
    },
];

const ID_SOURCE =
    "IDs come from crypto.randomUUID(), the UUIDs the backend accepts; never uuid, nanoid or Date.now().";

const DATE_NOW =
    "CallExpression[callee.object.name='Date'][callee.property.name='now']";

const ID_SYNTAX = [
    `TemplateLiteral > ${DATE_NOW}`,
    `CallExpression[callee.name='String'] > ${DATE_NOW}`,
    `MemberExpression[property.name='toString'] > ${DATE_NOW}`,
    `Property[key.name=/^id$|Id$/] > ${DATE_NOW}`,
].map((selector) => ({ selector, message: ID_SOURCE }));

const classStrings = (pattern: string, message: string) => [
    { selector: `Literal[value=${pattern}]`, message },
    { selector: `TemplateElement[value.raw=${pattern}]`, message },
];

const UI_SYNTAX = [
    ...classStrings(
        "/(^|\\s|:)transition-all(\\s|$)/",
        `Name the transitioned properties and take duration and easing from tokens.`,
    ),
    ...classStrings(
        "/^(?!.*focus-visible:).*(^|\\s)focus:outline-none(\\s|$)/",
        `Removing the outline needs a designed focus-visible replacement.`,
    ),
    ...[
        "JSXAttribute[name.name='aria-expanded'][value=null]",
        "JSXAttribute[name.name='aria-expanded'] > Literal",
        "JSXAttribute[name.name='aria-expanded'] > JSXExpressionContainer > Literal",
    ].map((selector) => ({
        selector,
        message: `Bind aria-expanded to the open state; a literal value announces the wrong state.`,
    })),
    {
        selector:
            "CallExpression[callee.object.name='window'][callee.property.name=/^(confirm|alert|prompt)$/]",
        message: `Use the dialog primitive with a consequence-first confirm, not a browser dialog.`,
    },
];

const DEEP_RELATIVE = {
    group: ["../*", "../**"],
    message:
        "Import through the '@/' alias. Deep-relative paths break when a file moves.",
};

const LIB_ABOVE_COMPONENTS = {
    group: ["@/components/*", "@/components/**"],
    message:
        "lib/ sits below components/. Move the shared type to lib/types or the value to lib/constants and import it from there.",
};

const PRIMITIVE_BASE = {
    group: [
        "radix-ui",
        "@radix-ui/*",
        "react-aria",
        "react-aria-components",
        "@react-aria/*",
        "@ark-ui/*",
        "@ariakit/*",
    ],
    message:
        "Primitives are built on Base UI (@base-ui/react). Add them with the shadcn CLI.",
};

const CLASS_JOIN = {
    group: ["clsx", "classnames"],
    message:
        "Join classes with cn from @/lib/utils/cn; it is tailwind-merge alone (docs/stack.md).",
};

const LOST_ON_MERIT = {
    group: [
        "tailwind-variants",
        "cva",
        "swr",
        "valibot",
        "arktype",
        "gray-matter",
        "@next/mdx",
        "velite",
        "next-mdx-remote",
        "@sanity/client",
        "rehype-highlight",
        "rehype-pretty-code",
        "rehype-starry-night",
        "@wooorm/starry-night",
        "lowlight",
        "highlight.js",
        "refractor",
        "prismjs",
        "sugar-high",
        "resend",
        "nodemailer",
        "postmark",
        "@arcjet/*",
        "botid",
        "@vercel/firewall",
    ],
    message:
        "This package lost on merit to the one docs/stack.md records for the same job. Use that, or rank it again through stackcraft.",
};

const BANNED_ICON_SETS = {
    group: [
        "@iconify-json/tabler",
        "@iconify-json/noviair",
        "@iconify-json/noviair-light",
        "@iconify-json/rivet-icons",
        "@iconify-json/qlementine-icons",
        "@iconify-json/flowbite",
        "@iconify-json/withicons",
        "@iconify-json/teenyicons",
        "@iconify-json/humbleicons",
        "@iconify-json/vadivam",
        "@iconify-json/iconaut",
        "@iconify-json/fa7-solid",
        "@iconify-json/fa7-regular",
        "@iconify-json/fa7-brands",
        "@iconify-json/fa6-solid",
        "@iconify-json/fa6-regular",
        "@iconify-json/fa6-brands",
        "@iconify-json/fa-solid",
        "@iconify-json/fa-regular",
        "@iconify-json/fa-brands",
        "@iconify-json/fa",
        "@iconify-json/ri",
        "@iconify-json/mingcute",
        "@iconify-json/material-symbols",
        "@iconify-json/radix-icons",
        "@iconify-json/lucide",
        "@iconify-json/ph",
        "@iconify-json/heroicons",
        "@iconify-json/streamline*",
    ],
    message:
        "This icon set is banned (docs/source-ledger.md, or Radix Icons by the primitive base); Iconify does not bring it back.",
};

const LEDGER_BANS = {
    group: [
        "@tabler/*",
        "@mingcute/react",
        "@remixicon/*",
        "@mantine/*",
        "@park-ui/*",
        "rivet-icons",
        "flowbite-react-icons",
        "@withicons/*",
        "withicons",
        "teenyicons",
        "humbleicons",
        "vadivam",
        "honestui",
        "iconaut-react",
        "@fortawesome/*",
        "@localmode/*",
        "open-props",
        "@adobe/leonardo-contrast-colors",
        "utopia-core",
        "kugiri",
        "@floating-ui/*",
        "vaul",
        "@chakra-ui/*",
        "@tremor/*",
        "sonner",
        "@fontsource/*",
        "@fontsource-variable/*",
        "lucide-react",
        "lucide",
        "@phosphor-icons/*",
        "@heroicons/*",
        "@streamlinehq/*",
        "@tanstack/*-table",
        "@tanstack/table-core",
        "@visx/*",
        "@formkit/auto-animate",
        "embla-carousel",
        "embla-carousel-*",
        "remediate",
    ],
    message:
        "This source is permanently banned (docs/source-ledger.md). Pick another through ui-sources or stackcraft.",
};

const restrictedImports = (
    paths: RestrictedPath[] = [],
    patterns = [DEEP_RELATIVE],
): RestrictedImports => [
    "error",
    {
        paths: [
            { name: "uuid", message: ID_SOURCE },
            { name: "nanoid", message: ID_SOURCE },
            ...paths,
        ],
        patterns: [
            PRIMITIVE_BASE,
            CLASS_JOIN,
            LOST_ON_MERIT,
            BANNED_ICON_SETS,
            LEDGER_BANS,
            ...patterns,
        ],
    },
];

const starterConfig: ConfigArray = [
    {
        plugins: { starter },
    },
    {
        rules: { "starter/no-comments": "error" },
    },
    {
        files: SOURCE,
        rules: {
            "starter/api-access-boundary": "error",
            "max-lines": [
                "error",
                {
                    max: MAX_FILE_LINES,
                    skipBlankLines: false,
                    skipComments: false,
                },
            ],
            "no-console": "error",
            "@typescript-eslint/no-explicit-any": "error",
            "no-restricted-syntax": ["error", ...ID_SYNTAX, ...UI_SYNTAX],
        },
    },
    {
        files: VIEWS,
        rules: {
            "starter/domain-types-in-lib": "error",
            "no-restricted-imports": restrictedImports([
                {
                    name: TRANSPORT_MODULE,
                    message:
                        "Components consume hooks. Import a use-<resource> hook from @/lib/hooks instead.",
                },
            ]),
        },
    },
    {
        files: ["lib/**/*.{ts,tsx}"],
        rules: {
            "no-restricted-imports": restrictedImports(
                [],
                [DEEP_RELATIVE, LIB_ABOVE_COMPONENTS],
            ),
        },
    },
    {
        files: COMPONENTS,
        rules: { "starter/one-component-per-file": "error" },
    },
    {
        files: PRIMITIVES,
        rules: {
            "starter/one-component-per-file": ["error", { compound: true }],
        },
    },
    {
        files: ROUTES,
        rules: { "starter/page-composes-only": "error" },
    },
    {
        files: TESTS,
        rules: { "max-lines": "off" },
    },
];

const eslintConfig = [
    ...defineConfig([
        ...nextVitals,
        ...nextTs,
        globalIgnores([
            ".next/**",
            "out/**",
            "build/**",
            "next-env.d.ts",
            GENERATED,
        ]),
    ]),
    ...starterConfig,
];

export default eslintConfig;
