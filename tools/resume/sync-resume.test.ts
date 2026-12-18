import {
    mkdtempSync,
    mkdirSync,
    readFileSync,
    rmSync,
    writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
    DEFAULT_SOURCE_JSON,
    DEFAULT_SOURCE_PDF,
    TARGET_DATA,
    checkResume,
    sanitizeResumeSource,
    syncResume,
} from "./sync-resume.ts";

const VALID_SOURCE = {
    _comment: "private note",
    name: "Aderibigbe Emmanuel",
    name_caps: "ADERIBIGBE EMMANUEL",
    title: "Full-Stack Software Engineer",
    contact: {
        location: "Ikeja, Lagos, Nigeria",
        phone: "+234 913 246 3467",
        email: "emmanueladeribigbe415@gmail.com",
        links: [
            {
                key: "github",
                label_v00: "GitHub",
                label_v01: "github.com/Hckerson",
                url: "https://github.com/Hckerson",
            },
        ],
    },
    education: {
        degree: "B.Sc. Computer Engineering",
        school: "Obafemi Awolowo University",
        abbrev: "OAU",
        city: "Ile-Ife",
        country: "Nigeria",
        dates: "2023 - Expected 2028",
        cgpa: "4.55 / 5.00 (First Class)",
        coursework: "Data Structures &amp; Algorithms",
    },
    summary: { v00: "Plain summary", v01: "<b>Bold</b> summary" },
    experience: [
        {
            role: "Full-Stack Developer",
            org: "Vouchmark",
            dates: "Sep 2025 - Present",
            arrangement: "Remote",
            note: "Business verification",
            bullets: [
                {
                    id: "payments",
                    v00: "Owned billing",
                    v01: "Owned <b>billing</b>",
                },
            ],
        },
    ],
    projects: [
        {
            name: "Keyhold",
            tagline: "Personal, live",
            year: "2026",
            stack: "NestJS · Next.js",
            bullets: [
                {
                    id: "escrow",
                    v00: "Built escrow",
                    v01: "Built <b>escrow</b>",
                },
            ],
        },
    ],
    skills_v00: [{ k: "Backend", v: ["NestJS"] }],
    skills_v01: [{ k: "Backend", v: ["NestJS"] }],
    _retired_projects: [{ name: "Waypoint" }],
};

const tempDirs: string[] = [];

const makeTempDir = () => {
    const dir = mkdtempSync(join(tmpdir(), "hckerson-resume-"));
    tempDirs.push(dir);
    return dir;
};

afterEach(() => {
    while (tempDirs.length > 0) {
        const dir = tempDirs.pop();
        if (dir) rmSync(dir, { recursive: true, force: true });
    }
});

describe("resume sync", () => {
    it("strips phone and private/retired fields during sanitization", () => {
        const sanitized = sanitizeResumeSource(VALID_SOURCE);

        expect("phone" in sanitized.contact).toBe(false);
        expect("_retired_projects" in sanitized).toBe(false);
        expect("_comment" in sanitized).toBe(false);
    });

    it("syncs JSON, metadata and PDF and passes parity check", async () => {
        const sourceDir = makeTempDir();
        const rootDir = makeTempDir();

        const jsonPath = join(sourceDir, DEFAULT_SOURCE_JSON);
        const pdfPath = join(sourceDir, DEFAULT_SOURCE_PDF);

        mkdirSync(join(sourceDir, "CV Builder"), { recursive: true });
        mkdirSync(join(sourceDir, "Master Resume"), { recursive: true });
        writeFileSync(jsonPath, JSON.stringify(VALID_SOURCE));
        writeFileSync(pdfPath, Buffer.from("%PDF-1.4 sample"));

        await syncResume({ rootDir, sourceDir });

        const syncedText = readFileSync(join(rootDir, TARGET_DATA), "utf8");
        expect(syncedText).not.toContain("+234");
        expect(syncedText).not.toContain("Waypoint");

        const check = await checkResume({ rootDir, sourceDir });
        expect(check).toEqual({ ok: true, sourceChecked: true, issues: [] });
    });

    it("supports explicit sourceJson and sourcePdf path overrides", async () => {
        const sourceDir = makeTempDir();
        const rootDir = makeTempDir();
        const sourceJson = join(sourceDir, "custom-resume.json");
        const sourcePdf = join(sourceDir, "custom-resume.pdf");

        writeFileSync(sourceJson, JSON.stringify(VALID_SOURCE));
        writeFileSync(sourcePdf, Buffer.from("%PDF-1.4 custom"));

        await syncResume({ rootDir, sourceJson, sourcePdf });

        const check = await checkResume({ rootDir, sourceJson, sourcePdf });
        expect(check).toEqual({ ok: true, sourceChecked: true, issues: [] });
    });

    it("fails parity check when source drifts from committed copy", async () => {
        const sourceDir = makeTempDir();
        const rootDir = makeTempDir();

        const jsonPath = join(sourceDir, DEFAULT_SOURCE_JSON);
        const pdfPath = join(sourceDir, DEFAULT_SOURCE_PDF);

        mkdirSync(join(sourceDir, "CV Builder"), { recursive: true });
        mkdirSync(join(sourceDir, "Master Resume"), { recursive: true });
        writeFileSync(jsonPath, JSON.stringify(VALID_SOURCE));
        writeFileSync(pdfPath, Buffer.from("%PDF-1.4 sample"));

        await syncResume({ rootDir, sourceDir });
        writeFileSync(
            jsonPath,
            JSON.stringify({ ...VALID_SOURCE, title: "Updated Title" }),
        );

        const check = await checkResume({ rootDir, sourceDir });
        expect(check.ok).toBe(false);
        expect(check.sourceChecked).toBe(true);
        expect(check.issues[0]).toContain("drifted");
    });
});
