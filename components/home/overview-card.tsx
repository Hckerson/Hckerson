import Link from "next/link";
import { CopyEmailButton } from "@/components/common/copy-email-button";
import { Panel } from "@/components/common/panel";
import { CONTACT_ROUTE } from "@/lib/constants";
import { HOME_COPY } from "@/lib/home/constants";
import type { HomeStat } from "@/lib/types/pages";

export function OverviewCard({
    lead,
    email,
    stats,
}: {
    lead: string;
    email: string;
    stats: readonly HomeStat[];
}) {
    return (
        <Panel>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <h2 className="text-text-muted text-[1.25rem] font-normal sm:text-[1.625rem]">
                    {HOME_COPY.overview}
                </h2>
                <div className="flex flex-wrap gap-2.5">
                    <Link
                        href={CONTACT_ROUTE}
                        className="min-h-touch-min border-border-dark text-text duration-fast hover:bg-wash-hover inline-flex items-center rounded-full border px-5 text-[0.875rem] font-medium transition-colors sm:text-[0.9375rem]"
                    >
                        {HOME_COPY.hire}
                    </Link>
                    <CopyEmailButton email={email} />
                </div>
            </div>
            <dl className="mt-[1.125rem] mb-[1.875rem] flex flex-wrap gap-x-[1.875rem] gap-y-3.5 sm:gap-x-[4.375rem] sm:gap-y-6">
                {stats.map((stat) => (
                    <div key={stat.label}>
                        <dt className="text-[0.8125rem] font-medium sm:text-[0.9375rem]">
                            <Link
                                href={stat.evidence}
                                className="text-text-muted duration-fast after:h-touch-min hover:text-text relative underline-offset-4 transition-colors after:absolute after:inset-x-0 after:top-1/2 after:-translate-y-1/2 hover:underline"
                            >
                                {stat.label}
                            </Link>
                        </dt>
                        <dd className="text-text text-[2.25rem] leading-[1.2] font-medium tracking-[-0.03em] sm:text-[3.25rem]">
                            {stat.value}
                            {stat.suffix ? (
                                <span className="text-text-muted">
                                    {stat.suffix}
                                </span>
                            ) : null}
                        </dd>
                    </div>
                ))}
            </dl>
            <p className="text-text-secondary max-w-[47.5rem] text-[0.9375rem] leading-[1.6] sm:text-[1.0625rem]">
                {lead}
            </p>
        </Panel>
    );
}
