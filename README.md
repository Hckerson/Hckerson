# Hckerson

The portfolio of a full-stack engineer: work, writing, resume and a way to get in touch. Built with the Next.js App Router; Next.js is the whole backend, with no user accounts.

## Getting started

```bash
cp .env.example .env
pnpm install
pnpm dev
```

The dev server runs on [localhost:3210](http://localhost:3210).

## Environment

| Variable               | Used for                                                    |
| ---------------------- | ----------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL` | The site's public origin; the base for metadata and share links |
| `NEXT_PUBLIC_API_URL`  | The starter's external-backend transport, dormant for now    |

## Scripts

`pnpm dev` · `pnpm build` · `pnpm start` · `pnpm type-check` · `pnpm lint` · `pnpm test` · `pnpm format` · `pnpm resources`

## Architecture

The binding conventions live in `.claude/CLAUDE.md` (no hardcoding, one source of truth, no code comments in TS/TSX, lint-enforced file shape). Read it before adding anything.

- `app/`: routes. `app/layout.tsx` sets the theme before first paint, the TanStack Query provider and the metadata template.
- `components/`: `ui` primitives on Base UI, `common` shared pieces.
- `lib/`: constants, hooks, Server Actions, types, utilities and seed data (`lib/data/`). No JSX.
- `styles/`: `tokens.css` holds every design token; `globals.css` maps them to Tailwind.
- `tools/`: custom ESLint rules, codemods, the contract generator and the resource-directory refresher. Not app code.
- `docs/stack.md`: why each package is in the stack.

## Design tokens

`styles/tokens.css` lists every design token with an empty value. Fill the values in; `styles/globals.css` maps them to Tailwind theme names (`text-text`, `bg-background`, `font-display`, `text-h*`, `ease-smooth`).

Until they are filled, some of Tailwind's own utilities resolve to nothing, because the theme points them at those empty tokens: `text-xs` to `text-lg`, `shadow-sm` to `shadow-2xl`, `rounded-xs` to `rounded-xl`, `ease-in`, `ease-out`, `ease-in-out` and `font-mono`.
