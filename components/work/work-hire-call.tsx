import Link from "next/link";
import { CopyEmailButton } from "@/components/common/copy-email-button";
import { Panel } from "@/components/common/panel";
import { STATUS_PILL_SOLID } from "@/components/site/status-panel";
import { CONTACT_ROUTE } from "@/lib/constants";
import { SITE_LABELS } from "@/lib/site/constants";
import { WORK_COPY } from "@/lib/work/constants";

export function WorkHireCall({ email }: { email: string }) {
    return (
        <Panel title={WORK_COPY.hireHeading} titleId="work-hire">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-text-secondary max-w-[40rem] text-[0.9375rem] leading-[1.6] sm:text-[1.0625rem]">
                    {WORK_COPY.hireLead}
                </p>
                <div className="flex shrink-0 flex-wrap gap-2.5">
                    <Link href={CONTACT_ROUTE} className={STATUS_PILL_SOLID}>
                        {SITE_LABELS.hireCallAction}
                    </Link>
                    <CopyEmailButton email={email} />
                </div>
            </div>
        </Panel>
    );
}
