import Link from "next/link";
import { Panel } from "@/components/common/panel";
import { CONTACT_ROUTE } from "@/lib/constants";
import type { AvailabilityView } from "@/lib/content/availability";
import { HOME_COPY } from "@/lib/home/constants";
import { describeAvailability, formatDay } from "@/lib/home/describe-availability";

export function AvailabilityCard({ availability }: { availability: AvailabilityView }) {
    return (
        <Panel
            title={HOME_COPY.availability}
            titleId="home-availability"
            aside={
                <p className="flex items-center gap-[0.4375rem] text-[0.8125rem] text-text-muted">
                    <span aria-hidden className="size-2 shrink-0 rounded-full bg-success" />
                    <span>
                        {HOME_COPY.availabilityCurrent} ·{" "}
                        <time dateTime={availability.updated}>{formatDay(availability.updated)}</time>
                    </span>
                </p>
            }
        >
            {availability.hasEntries ? (
                <ul>
                    {availability.entries.map((entry) => {
                        const line = describeAvailability(entry);
                        return (
                            <li key={entry.kind} className="border-b border-border-light py-3">
                                <p className="text-[0.9375rem] font-medium text-text">{line.title}</p>
                                <p className="text-[0.8125rem] text-text-muted">{line.detail}</p>
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <p className="text-ui-base text-text">{availability.fallback}</p>
            )}
            <Link
                href={CONTACT_ROUTE}
                className="mt-[1.125rem] forced-boundary flex min-h-touch-min items-center justify-center rounded-full bg-primary text-[0.9375rem] font-semibold text-primary-foreground transition-colors duration-fast hover:bg-primary-dark"
            >
                {HOME_COPY.enquiry}
            </Link>
        </Panel>
    );
}
