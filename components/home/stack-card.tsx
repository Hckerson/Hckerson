import { Panel } from "@/components/common/panel";
import { HOME_COPY } from "@/lib/home/constants";
import type { ResumeSkillGroup } from "@/lib/types/resume";

export function StackCard({ stack }: { stack: ResumeSkillGroup[] }) {
    const tools = stack.flatMap((group) => group.v);

    return (
        <Panel title={HOME_COPY.stack} titleId="home-stack">
            <ul className="flex flex-wrap gap-1.5">
                {tools.map((tool) => (
                    <li
                        key={tool}
                        className="rounded-full border border-border bg-background-muted px-2.5 py-[0.3125rem] text-[0.8125rem] text-text-secondary"
                    >
                        {tool}
                    </li>
                ))}
            </ul>
        </Panel>
    );
}
