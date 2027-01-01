"use client";

import { useState } from "react";
import { STATUS_PILL, STATUS_PILL_SOLID } from "@/components/site/status-panel";
import { WorkCard } from "@/components/work/work-card";
import type { CaseStudyDomain } from "@/lib/types/content";
import type { WorkCard as WorkCardData } from "@/lib/types/pages";
import { DOMAIN_LABELS, WORK_COPY, WORK_FILTERS } from "@/lib/work/constants";

export function WorkGallery({ studies }: { studies: WorkCardData[] }) {
    const [domain, setDomain] = useState<CaseStudyDomain | null>(null);
    const filters = WORK_FILTERS.filter((filter) =>
        studies.some((study) => study.domains.includes(filter)),
    );
    const shown = domain
        ? studies.filter((study) => study.domains.includes(domain))
        : studies;
    const options = [null, ...filters] as const;

    return (
        <section aria-labelledby="work-gallery" className="flex flex-col gap-3">
            <h2 id="work-gallery" className="sr-only">
                {WORK_COPY.gallery}
            </h2>
            <div
                role="group"
                aria-label={WORK_COPY.filterLabel}
                className="flex flex-wrap gap-2.5 lg:flex-nowrap"
            >
                {options.map((option) => (
                    <button
                        key={option ?? "all"}
                        type="button"
                        aria-pressed={domain === option}
                        onClick={() => setDomain(option)}
                        className={`${domain === option ? STATUS_PILL_SOLID : STATUS_PILL} justify-center lg:flex-1`}
                    >
                        {option ? DOMAIN_LABELS[option] : WORK_COPY.filterAll}
                    </button>
                ))}
            </div>
            <p aria-live="polite" className="sr-only">
                {WORK_COPY.showing(shown.length)}
            </p>
            <ul
                aria-labelledby="work-gallery"
                className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:gap-3.5"
            >
                {shown.map((study) => (
                    <li key={study.slug}>
                        <WorkCard study={study} />
                    </li>
                ))}
            </ul>
        </section>
    );
}
