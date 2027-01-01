import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { differingFiles, generate, OUTPUT_DIR } from "./contract-files.ts";

const BACKEND_CONTRACT = "../backend/openapi.json";
const SOURCE = process.env.CONTRACT_SOURCE ?? BACKEND_CONTRACT;
const CHECK = process.argv.includes("--check");

const missingSource = () =>
    `${SOURCE} not found - regenerate it in the backend, or set CONTRACT_SOURCE to the backend's openapi.json\n`;

const current = (path: string) => (existsSync(path) ? readFileSync(path, "utf8") : "");

const write = async (): Promise<void> => {
    const { files, summary } = await generate(SOURCE);

    mkdirSync(OUTPUT_DIR, { recursive: true });
    for (const [path, output] of files) writeFileSync(path, output);

    process.stdout.write(`${OUTPUT_DIR}: ${summary} from ${SOURCE}\n`);
};

const check = async (): Promise<void> => {
    const differing = differingFiles((await generate(SOURCE)).files, current);

    if (differing.length === 0) {
        process.stdout.write(`${SOURCE}: matches ${OUTPUT_DIR}\n`);
        return;
    }

    process.stdout.write(`${SOURCE}: differs in ${differing.join(", ")}\n`);
    process.stderr.write("run pnpm contract after changing a backend DTO\n");
    process.exit(1);
};

if (!existsSync(SOURCE)) {
    process.stdout.write(missingSource());
    process.exit(1);
}

void (CHECK ? check() : write());
