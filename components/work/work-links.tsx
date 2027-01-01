import Link from "next/link";
import { STATUS_PILL } from "@/components/site/status-panel";
import { WRITING_ROUTE } from "@/lib/constants";
import type { ResumeLink } from "@/lib/types/resume";
import { WORK_COPY } from "@/lib/work/constants";

export function WorkLinks({
    profiles,
    email,
    hasPosts,
}: {
    profiles: ResumeLink[];
    email: string;
    hasPosts: boolean;
}) {
    const pill = `${STATUS_PILL} justify-center lg:flex-1`;

    return (
        <nav aria-label={WORK_COPY.links}>
            <ul className="flex flex-wrap gap-2.5 lg:flex-nowrap">
                <li className="lg:flex-1 lg:[&>*]:w-full">
                    {hasPosts ? (
                        <Link href={WRITING_ROUTE} className={pill}>
                            {WORK_COPY.writing}
                        </Link>
                    ) : (
                        <span
                            className={`${pill} text-text-muted hover:bg-transparent`}
                        >
                            {WORK_COPY.writingEmpty}
                        </span>
                    )}
                </li>
                {profiles.map((profile) => (
                    <li key={profile.key} className="lg:flex-1 lg:[&>*]:w-full">
                        <a
                            href={profile.url}
                            rel="me noopener"
                            className={pill}
                        >
                            {profile.label_v00}
                        </a>
                    </li>
                ))}
                <li className="lg:flex-1 lg:[&>*]:w-full">
                    <a href={`mailto:${email}`} className={pill}>
                        {WORK_COPY.email}
                    </a>
                </li>
            </ul>
        </nav>
    );
}
