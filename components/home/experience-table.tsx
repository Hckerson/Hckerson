import { HOME_COPY } from "@/lib/home/constants";
import type { ResumeEducation, ResumeExperience } from "@/lib/types/resume";

const ROW = "grid grid-cols-[10rem_1fr_1fr] gap-4 px-5 py-3.5";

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
            <ul className="sm:hidden">
                {rows.map((row) => (
                    <li
                        key={row.key}
                        className="border-border-light border-b py-3 last:border-b-0"
                    >
                        <p className="text-text text-[0.9375rem]">
                            {row.where}
                        </p>
                        <p className="text-text-muted text-[0.8125rem]">
                            {row.dates}
                        </p>
                        <p className="text-text-secondary text-[0.8125rem]">
                            {row.role}
                        </p>
                    </li>
                ))}
            </ul>
            <div
                role="region"
                aria-label={HOME_COPY.experienceTableLabel}
                tabIndex={0}
                className="hidden overflow-x-auto rounded-[0.875rem] sm:block"
            >
                <table className="border-border w-full min-w-[34rem] overflow-hidden rounded-[0.875rem] border text-left">
                    <thead>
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
                                <td role="cell" className="text-text-muted">
                                    {row.dates}
                                </td>
                                <th
                                    scope="row"
                                    role="rowheader"
                                    className="text-text font-normal"
                                >
                                    {row.where}
                                </th>
                                <td role="cell" className="text-text-secondary">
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
