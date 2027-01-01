import Link from "next/link";
import { WORK_ROUTE, caseStudyRoute } from "@/lib/constants";
import { HOME_COPY } from "@/lib/home/constants";
import type { CaseStudySummary } from "@/lib/types/content";

export function WorkCards({ studies }: { studies: CaseStudySummary[] }) {
    return (
        <section aria-labelledby="home-work">
            <h2 id="home-work" className="sr-only">
                {HOME_COPY.work}
            </h2>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:gap-3.5">
                {studies.map((study) => (
                    <li key={study.slug}>
                        <Link
                            href={caseStudyRoute(study.slug)}
                            className="border-border bg-card duration-fast hover:border-border-dark block h-full rounded-[1.375rem] border p-5 transition-colors lg:p-7"
                        >
                            <span
                                aria-hidden
                                className="bg-secondary mb-4 block size-11 rounded-full"
                            />
                            <span className="text-text block text-base font-medium sm:text-[1.0625rem]">
                                {study.name}
                            </span>
                            <span className="text-text-muted mt-0.5 block text-[0.75rem] sm:text-[0.8125rem]">
                                {study.role} ·{" "}
                                {study.period.replace(" - ", " – ")}
                            </span>
                            <span className="text-text-muted mt-1.5 line-clamp-4 block text-[0.8125rem] leading-[1.5] sm:text-[0.875rem]">
                                {study.summary}
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
            <div className="mt-3.5 flex justify-end">
                <Link
                    href={WORK_ROUTE}
                    className="min-h-touch-min border-border-dark text-text duration-fast hover:bg-wash-hover inline-flex items-center rounded-full border px-5 text-[0.875rem] font-medium transition-colors sm:text-[0.9375rem]"
                >
                    {HOME_COPY.allWork}
                </Link>
            </div>
        </section>
    );
}
