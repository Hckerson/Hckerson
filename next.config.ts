import type { NextConfig } from "next";
import { SECURITY_HEADERS } from "./lib/site/security-headers";

const nextConfig: NextConfig = {
    poweredByHeader: false,
    devIndicators: { position: "bottom-right" },
    headers() {
        return Promise.resolve([
            { source: "/:path*", headers: SECURITY_HEADERS },
        ]);
    },
    redirects() {
        return [
            {
                source: "/cv",
                destination: "/resume",
                permanent: true,
            },
            {
                source: "/cv.pdf",
                destination: "/resume.pdf",
                permanent: true,
            },
        ];
    },
};

export default nextConfig;
