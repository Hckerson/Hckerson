import { ApproachCard } from "@/components/common/approach-card";
import { AvailabilityCard } from "@/components/common/availability-card";
import { ExperienceTable } from "@/components/common/experience-table";
import { StackCard } from "@/components/common/stack-card";
import { WorkGallery } from "@/components/work/work-gallery";
import { WorkHero } from "@/components/work/work-hero";
import { WorkHireCall } from "@/components/work/work-hire-call";
import { WorkLinks } from "@/components/work/work-links";
import type { WorkView } from "@/lib/types/pages";

export function WorkPage({ work }: { work: WorkView }) {
    return (
        <main
            id="main"
            className="flex flex-col gap-3 px-4 pt-4 pb-10 lg:gap-4"
        >
            <WorkHero />
            <WorkGallery studies={work.studies} />
            <WorkHireCall email={work.email} />
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-4">
                <ApproachCard items={work.approach} />
                <AvailabilityCard availability={work.availability} />
            </div>
            <ExperienceTable
                experience={work.experience}
                education={work.education}
            />
            <StackCard stack={work.stack} />
            <WorkLinks
                profiles={work.profiles}
                email={work.email}
                hasPosts={work.hasPosts}
            />
        </main>
    );
}
