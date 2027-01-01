import { HOME_COPY } from "@/lib/home/constants";
import type { ResumeEducation, ResumeExperience } from "@/lib/types/resume";

const ROW =
    "grid grid-cols-1 gap-0.5 px-4 py-3 sm:grid-cols-[10rem_1fr_1fr] sm:gap-4 sm:px-5 sm:py-3.5";

export function ExperienceTable({
    experience,
    education,
}: {
    experience: ResumeExperience[];
    education: ResumeEducation;
}) {
    const rows = [
        ...experience.map((entry) => ({
            key: entry.org,
            dates: entry.dates,
            where: entry.org,
            role: `${entry.role} · ${entry.arrangement}`,
        })),
        {
            key: education.school,
            dates: education.dates,
            where: education.school,
            role: `${education.degree} · ${education.cgpa}`,
        },
    ];

    return (
        <section
            aria-labelledby="home-experience"
            className="forced-boundary bg-card rounded-[1.375rem] p-5 lg:p-7"
        >
            <h2
                id="home-experience"
                className="text-text mb-4 text-[1.25rem] font-medium sm:text-[1.5rem]"
            >
                {HOME_COPY.experienceHeading}
            </h2>
            <div
                role="region"
                aria-label={HOME_COPY.experienceTableLabel}
                tabIndex={0}
                className="overflow-x-auto rounded-[0.875rem]"
            >
                <table className="border-border w-full overflow-hidden rounded-[0.875rem] border text-left sm:min-w-[34rem]">
                    <thead className="max-sm:sr-only">
                        <tr
                            role="row"
                            className={`${ROW} border-border text-text-muted border-b text-[0.875rem] font-medium`}
                        >
                            {HOME_COPY.experienceColumns.map((column) => (
                                <th
                                    key={column}
                                    scope="col"
                                    role="columnheader"
                                    className="font-medium"
                                >
                                    {column}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row) => (
                            <tr
                                key={row.key}
                                role="row"
                                className={`${ROW} border-border-light border-b text-[0.9375rem] last:border-b-0`}
                            >
                                <td
                                    role="cell"
                                    className="text-text-muted max-sm:text-[0.8125rem]"
                                >
                                    {row.dates}
                                </td>
                                <th
                                    scope="row"
                                    role="rowheader"
                                    className="text-text font-normal max-sm:order-first"
                                >
                                    {row.where}
                                </th>
                                <td
                                    role="cell"
                                    className="text-text-secondary max-sm:text-[0.8125rem]"
                                >
                                    {row.role}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
