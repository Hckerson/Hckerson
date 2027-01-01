import { ApproachCard } from "@/components/common/approach-card";
import { AvailabilityCard } from "@/components/common/availability-card";
import { ExperienceTable } from "@/components/common/experience-table";
import { OverviewCard } from "@/components/home/overview-card";
import { StackCard } from "@/components/common/stack-card";
import { TopBar } from "@/components/home/top-bar";
import { WorkCards } from "@/components/home/work-cards";
import { WritingCard } from "@/components/home/writing-card";
import type { HomeView } from "@/lib/types/pages";

export function HomeDashboard({ home }: { home: HomeView }) {
    return (
        <main id="main" className="px-4 pb-10 lg:px-[1.875rem]">
            <TopBar location={home.location} />
            <div className="grid grid-cols-1 gap-3 lg:gap-4 lg:grid-cols-[minmax(0,1fr)_21.25rem]">
                <div className="flex min-w-0 flex-col gap-3 lg:gap-4">
                    <OverviewCard
                        lead={home.lead}
                        email={home.email}
                        stats={home.stats}
                    />
                    <WorkCards studies={home.caseStudies} />
                    <ExperienceTable
                        experience={home.experience}
                        education={home.education}
                    />
                </div>
                <div className="flex flex-col gap-3 lg:gap-4">
                    <AvailabilityCard availability={home.availability} />
                    <StackCard stack={home.stack} />
                    <ApproachCard items={home.approach} />
                    {home.latestPosts.length > 0 ? (
                        <WritingCard posts={home.latestPosts} />
                    ) : null}
                </div>
            </div>
        </main>
    );
}
