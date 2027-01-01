import { Panel } from "@/components/common/panel";
import { HOME_COPY } from "@/lib/home/constants";
import type { ApproachItem } from "@/lib/types/content";

export function ApproachCard({ items }: { items: readonly ApproachItem[] }) {
    return (
        <Panel title={HOME_COPY.approach} titleId="home-approach">
            <ol>
                {items.map((item) => (
                    <li
                        key={item.id}
                        className="border-b border-border-light py-2 text-[0.875rem] leading-[1.5] text-text-secondary"
                    >
                        {item.statement}
                    </li>
                ))}
            </ol>
        </Panel>
    );
}
