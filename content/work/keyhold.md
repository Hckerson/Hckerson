---
slug: keyhold
order: 4
name: Keyhold
organisation: Keyhold
role: Creator & Full-Stack Engineer
engagement: personal
domains:
    - marketplaces
    - payments
    - testing-ci
status: live
period: "2026"
arrangement: Self-directed
summary: Built a property marketplace end to end with Stripe escrow, generated purchase agreements, and acceptance tests that caught a double-release escrow bug.
resumeKey: Keyhold
evidence:
    - label: Keyhold live site
      url: https://keyhol.me
draft: false
---

## Problem

Property transactions involve multiple parties, staged offers, escrow funds, and formal purchase documents across buyer, seller, and admin workflows. Keyhold was built to handle the full transaction lifecycle with strict financial and accessibility guarantees.

## Decisions

- Designed and built the marketplace end to end using NestJS, TypeScript, PostgreSQL, Prisma, Stripe, Next.js, and React Query across buyer, seller, and admin portals.
- Implemented listings, search, offers, Stripe escrow handling, and generated purchase agreements inside one typed full-stack contract.
- Backed the system with automated acceptance-criteria and accessibility tests covering core transaction paths.

## What broke

- Acceptance-criteria tests caught an escrow release path that could fire twice under repeated triggers. Fixing the transition guard at the source prevented duplicate escrow releases before deployment.

## Outcome

Keyhold is live at keyhol.me across buyer, seller, and admin portals, backed by acceptance and accessibility test coverage.
