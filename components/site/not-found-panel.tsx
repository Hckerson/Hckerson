import Link from "next/link";
import { RequestedPath } from "@/components/site/requested-path";
import {
    STATUS_PILL,
    STATUS_PILL_SOLID,
    StatusPanel,
} from "@/components/site/status-panel";
import { NOT_FOUND_LINKS, STATUS_COPY } from "@/lib/site/status-constants";

export function NotFoundPanel() {
    const copy = STATUS_COPY.notFound;

    return (
        <StatusPanel
            title={copy.title}
            code={copy.code}
            lead={
                <>
                    {copy.lead}
                    <RequestedPath />
                </>
            }
        >
            {NOT_FOUND_LINKS.map((link, index) => (
                <Link
                    key={link.href}
                    href={link.href}
                    className={index === 0 ? STATUS_PILL_SOLID : STATUS_PILL}
                >
                    {link.label}
                </Link>
            ))}
        </StatusPanel>
    );
}
