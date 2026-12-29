---
slug: client-education-platform
order: 3
name: Client Education Platform
organisation: Client Education Platform
role: Full-Stack Engineer
engagement: freelance
domains:
    - education
    - payments
    - security
    - admin-systems
    - testing-ci
status: pre-launch
period: "2026"
arrangement: Remote
summary: Architected a multi-role education platform with child-safety compliance, an in-app Paystack wallet, and a Postgres-backed contract release gate.
resumeKey: Client Education Platform
evidence: []
privateReason: Pre-launch freelance engagement; the client remains unnamed and repositories stay private until public launch and permission.
draft: false
---

## Problem

The client needed a full education platform serving five distinct roles (students, guardians, schools, mentors, and judges) across contests and judging, mentoring, school management, and an in-app Paystack wallet, while enforcing strict child-safety compliance from day one.

## Decisions

- Architected the platform with NestJS, Prisma, PostgreSQL, Next.js, Paystack, and GitHub Actions, building the backend API and admin console end to end.
- Implemented child-safety compliance directly in the domain layer: guardian consent with age checks, a tamper-proof audit log, data-subject request workflows, and a breach register.
- Translated the client's written policy requirements directly into automated acceptance tests so compliance rules cannot regress silently.
- Built a pull-request release gate running end-to-end tests against a real PostgreSQL database, type-check, lint, and an API-contract check keeping both frontends in sync.

## What broke

- Without an automated contract check between the NestJS backend and both Next.js frontends, schema drift could break client requests silently during rapid iteration. Enforcing contract parity in CI eliminated that class of mismatch before merge.

## Outcome

The backend, admin console, child-safety compliance controls, and automated PostgreSQL release gate are complete and ready for launch.
