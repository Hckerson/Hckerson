---
slug: tekcify
order: 2
name: Tekcify
organisation: Tekcify
role: Full-Stack Engineer
engagement: employment
domains:
    - identity
    - security
    - admin-systems
    - testing-ci
status: live
period: Oct 2025 - Present
arrangement: Remote, part-time
summary: Built end-to-end 2FA, fixed unbounded session renewal and redirect hijacking, and set up Postgres-backed CI across 4 product repositories for 28,000+ active users.
resumeKey: Tekcify
evidence: []
privateReason: The shared identity provider and internal admin platform are private production systems owned by Tekcify.
draft: false
---

## Problem

Tekcify operates a shared identity provider and internal admin platform serving 28,000+ active users across 50+ countries and 5 products. Authentication security, account recovery, cross-product operational visibility, and CI coverage needed to hold up at multi-product scale.

## Decisions

- Built two-factor authentication end to end across the identity provider, sign-in UI, account dashboard, and admin console, covering enrollment, email-based recovery, backup-code login, and support-led resets.
- Built internal admin dashboards across 5 products for users, revenue, analytics, and service health, alongside role management and incident alerting.
- Set up CI across 4 product repositories, including PostgreSQL-backed integration and end-to-end tests for the identity provider.

## What broke

- In the shared sign-in service, 30-day sessions renewed on every visit and therefore never expired. Added an absolute session lifetime cap and `max_age` enforcement.
- Identified and closed two redirect-hijacking paths in the sign-in flow.

## Outcome

Authentication, recovery, session caps, and admin operations are backed by automated Postgres-integrated CI across 4 product repositories for 28,000+ active users across 50+ countries.
