import Link from "next/link";
import { WorkLogo } from "@/components/common/work-logo";
import { WorkRings } from "@/components/work/work-rings";
import { caseStudyRoute } from "@/lib/constants";
import type { WorkCard as WorkCardData } from "@/lib/types/pages";
import {
    DOMAIN_LABELS,
    ENGAGEMENT_LABELS,
    STATUS_LABELS,
} from "@/lib/work/constants";

export function WorkCard({ study }: { study: WorkCardData }) {
    const [tag] = study.domains;

    return (
        <Link
            href={caseStudyRoute(study.slug)}
            className="border-border bg-card duration-fast hover:border-border-dark relative flex h-full min-h-[20rem] flex-col justify-between overflow-hidden rounded-[1.375rem] border p-5 transition-colors lg:p-7"
        >
            <WorkRings />
            <span className="relative flex items-start justify-between gap-3">
                <WorkLogo slug={study.slug} />
                {tag ? (
                    <span className="border-border bg-background-muted text-text-secondary rounded-full border px-2.5 py-[0.3125rem] text-[0.8125rem]">
                        {DOMAIN_LABELS[tag]}
                    </span>
                ) : null}
            </span>
            <span className="relative">
                <span className="text-text block text-base font-medium sm:text-[1.0625rem]">
                    {study.name}
                </span>
                <span className="text-text-muted mt-0.5 block text-[0.75rem] sm:text-[0.8125rem]">
                    {study.organisation === study.name
                        ? ""
                        : `${study.organisation} · `}
                    {ENGAGEMENT_LABELS[study.engagement]} ·{" "}
                    {study.period.replace(" - ", " – ")} ·{" "}
                    {STATUS_LABELS[study.status]}
                </span>
                <span className="text-text-muted mt-1.5 block text-[0.8125rem] leading-[1.5] sm:text-[0.875rem]">
                    {study.summary}
                </span>
                <span className="text-text-secondary mt-3 block text-[0.75rem] sm:text-[0.8125rem]">
                    {study.domains
                        .map((domain) => DOMAIN_LABELS[domain])
                        .join(" · ")}
                </span>
            </span>
        </Link>
    );
}
