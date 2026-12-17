# Owner decisions

Every owner answer to a challenge, a stack pick or a UI question, newest at the bottom. Append-only: a reversed answer gets a new row naming the row it replaces.

| # | Date | Session | Question | Options (recommended marked) | Challenger verdict | Owner's answer | Applied to |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-17 | main | Order for filling in what the design OS says exists but the repo lacks (headshot, monogram, availability, case-study and About drafts) | Challenger's order (recommended); same plus resume sync first; original order (write `.md` before D-1) | Adjust: decide D-1 first; keep the uncropped headshot out of `public/`; availability shaped per IA-5 with schema in `lib/validations/content.ts` and type in `lib/types/availability.ts`; start this file now | Challenger's order | D-1 via stackcraft; `public/images/headshot.jpg`, `public/brand/hk-monogram.png`, `lib/data/availability.ts`; drafts after D-1 with `draft: true` |
| 2 | 2026-12-17 | main | Clean `hckerson` as a starter kit after full-repo audit | Keep Hckerson work and fix concrete hygiene issues (recommended); remove specific dormant/meta items; reset to generic starter | Adjust: keep active Hckerson work and dormant starter layer per CLAUDE.md Rule 3; fix concrete config, barrel, `.gitignore`, and root-route hygiene issues | Fix all concrete hygiene issues | `.env`, `.gitignore`, `pnpm-workspace.yaml`, `.editorconfig`, `lib/types/index.ts`, `lib/utils/internal-path.test.ts`, `app/page.tsx` |
