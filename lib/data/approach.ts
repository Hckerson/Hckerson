import type { ApproachItem } from "@/lib/types/content";

export const APPROACH_ITEMS: readonly ApproachItem[] = [
    {
        id: "schema-to-interface",
        statement:
            "Own features from database schema and ledger invariants to the user interface.",
        caseStudySlug: "vouchmark",
    },
    {
        id: "fix-at-source",
        statement:
            "Fix root causes at the source: session caps, redirect guards, and idempotent money flows.",
        caseStudySlug: "tekcify",
    },
    {
        id: "tests-and-ci",
        statement:
            "Turn policy and contract requirements into automated tests that run against real PostgreSQL on every pull request.",
        caseStudySlug: "client-education-platform",
    },
    {
        id: "verify-transitions",
        statement:
            "Guard financial state transitions with acceptance and accessibility tests before release.",
        caseStudySlug: "keyhold",
    },
];
