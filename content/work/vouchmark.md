---
slug: vouchmark
order: 1
name: Vouchmark
organisation: Vouchmark
role: Full-Stack Developer
engagement: employment
domains:
    - payments
    - verification
    - admin-systems
    - testing-ci
status: live
period: Sep 2025 - Present
arrangement: Remote
summary: Owned payments, deterministic AI document verification, API CI, and the admin console component system across 5 paid products.
resumeKey: Vouchmark
evidence: []
privateReason: Production repositories and internal admin consoles belong to Vouchmark and are private.
draft: false
---

## Problem

Vouchmark is a business-verification platform covering registry and tax checks, trust scores, vendor monitoring, and a prepaid wallet across 5 paid products. Critical financial and verification workflows needed deterministic guarantees, reliable billing reconciliation, and automated release checks before changes reached production.

## Decisions

- Built and owned the payments and billing layer around a wallet ledger, Paystack reconciliation, refunds, chargebacks, VAT invoicing, and spend controls across all 5 paid products.
- Rebuilt AI document verification for company-registry and tax certificates by moving final verdicts out of raw model output and into deterministic application code, guarded by prompt-injection checks and an accuracy evaluation harness.
- Designed a shared component system for the admin console spanning payments, KYB, disputes, and compliance screens so operational workflows stayed consistent.
- Established the API CI pipeline and made automated tests a requirement on every change.

## What broke

- Test-mode payments were being booked as real revenue, and duplicate charges could occur under retry paths. Both were fixed at the source in the billing and reconciliation flow.
- The API CI pipeline had never actually executed prior to the fix, leaving regressions undetected until runtime.
- Three upstream vendor-monitoring sources failed simultaneously, exposing a race condition that could double-charge wallet balances. Restoring monitoring and closing the race prevented repeat deductions.

## Outcome

Payments, document verification, vendor monitoring, and admin operations run under automated CI and deterministic guards across 5 paid products.
