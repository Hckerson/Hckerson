import { existsSync } from "node:fs";
import { checkResume, syncResume } from "./sync-resume.ts";

if (!process.env.RESUME_SOURCE_DIR && existsSync(".env")) {
    process.loadEnvFile(".env");
}

const paths = {
    rootDir: process.cwd(),
    sourceDir: process.env.RESUME_SOURCE_DIR || undefined,
    sourceJson: process.env.RESUME_SOURCE_JSON || undefined,
    sourcePdf: process.env.RESUME_SOURCE_PDF || undefined,
};

const checkMode = process.argv.includes("--check");

if (checkMode) {
    const result = await checkResume(paths);
    if (!result.ok) {
        for (const issue of result.issues) {
            process.stderr.write(`${issue}\n`);
        }
        process.exit(1);
    }
    const scope = result.sourceChecked
        ? "committed files match source"
        : "committed files valid (source directory not present)";
    process.stdout.write(`resume:check ok: ${scope}\n`);
} else {
    const { meta } = await syncResume(paths);
    process.stdout.write(
        `resume:sync ok: ${meta.pdfBytes} bytes, synced ${meta.syncedAt}\n`,
    );
}
