import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
