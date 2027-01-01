import { RESUME_ROUTE, caseStudyRoute } from "@/lib/constants";
import type { HomeStat } from "@/lib/types/pages";

export const HOME_CASE_STUDY_SLUGS = [
    "vouchmark",
    "tekcify",
    "client-education-platform",
    "keyhold",
] as const;

export const HOME_STATS: readonly HomeStat[] = [
    {
        label: "Active users served",
        value: "28,000",
        suffix: "+",
        evidence: caseStudyRoute("tekcify"),
    },
    { label: "Paid products shipped", value: "5", evidence: caseStudyRoute("vouchmark") },
    { label: "CGPA", value: "4.55", suffix: " / 5", evidence: RESUME_ROUTE },
];
