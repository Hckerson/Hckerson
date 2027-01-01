declare namespace NodeJS {
    interface ProcessEnv {
        readonly NODE_ENV: "development" | "production" | "test";
        NEXT_PUBLIC_SITE_URL?: string;
        NEXT_PUBLIC_API_URL?: string;
        CONTRACT_SOURCE?: string;
        RESUME_SOURCE_DIR?: string;
        RESUME_SOURCE_JSON?: string;
        RESUME_SOURCE_PDF?: string;
        CI?: string;
        VERCEL_ENV?: "production" | "preview" | "development";
        E2E_PORT?: string;
    }
}
