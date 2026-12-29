import "@/styles/globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { QueryProvider } from "@/components/common/query-provider";
import {
    SITE_DESCRIPTION,
    SITE_NAME,
    SITE_TITLE_TEMPLATE,
    SITE_URL,
} from "@/lib/constants";
import { themeScript } from "@/lib/theme/script";
import { fontVariables } from "@/app/fonts";

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: { default: SITE_NAME, template: SITE_TITLE_TEMPLATE },
    description: SITE_DESCRIPTION,
};

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="en" className={fontVariables} suppressHydrationWarning>
            <head>
                <script dangerouslySetInnerHTML={{ __html: themeScript }} />
            </head>
            <body>
                <QueryProvider>{children}</QueryProvider>
            </body>
        </html>
    );
}
