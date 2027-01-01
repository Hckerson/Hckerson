import { JsonLd } from "@/components/common/json-ld";
import { WorkPage } from "@/components/work/work-page";
import { readWorkPage } from "@/lib/content/work-page";
import { workMetadata } from "@/lib/site/metadata";
import { workJsonLd } from "@/lib/work/structured-data";

export const metadata = workMetadata();

export default function Work() {
    return (
        <>
            <JsonLd data={workJsonLd()} />
            <WorkPage work={readWorkPage()} />
        </>
    );
}
