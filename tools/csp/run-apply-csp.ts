import { VERCEL_PREVIEW_ENV } from "../../lib/site/csp.ts";
import { applyCsp } from "./apply-csp.ts";

const preview = process.env.VERCEL_ENV === VERCEL_PREVIEW_ENV;
const result = applyCsp({ distDir: ".next", preview });

if (result.issues.length > 0) {
    for (const issue of result.issues) {
        process.stderr.write(`csp: ${issue}\n`);
    }
    process.exit(1);
}

process.stdout.write(
    `csp ok: ${result.files.length} HTML files, ${result.scripts} inline scripts hashed${preview ? ", preview toolbar sources added" : ""}\n`,
);
