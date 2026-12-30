declare namespace NodeJS {
    interface ProcessEnv {
        readonly NODE_ENV: "development" | "production" | "test";
        NEXT_PUBLIC_SITE_URL?: string;
        NEXT_PUBLIC_API_URL?: string;
        CONTRACT_SOURCE?: string;
        RESUME_SOURCE_DIR?: string;
        RESUME_SOURCE_JSON?: string;
        RESUME_SOURCE_PDF?: string;
    }
}
