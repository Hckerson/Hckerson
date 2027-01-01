import { JsonLd } from "@/components/common/json-ld";
import { HomeDashboard } from "@/components/home/home-dashboard";
import { readHome } from "@/lib/content/home";
import { homeJsonLd } from "@/lib/home/structured-data";
import { homeMetadata } from "@/lib/site/metadata";

export const metadata = homeMetadata();

export default function Home() {
    return (
        <>
            <JsonLd data={homeJsonLd()} />
            <HomeDashboard home={readHome()} />
        </>
    );
}
