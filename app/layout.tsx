import "@/styles/globals.css";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { QueryProvider } from "@/components/common/query-provider";
import {
    SITE_DESCRIPTION,
    SITE_NAME,
    SITE_TITLE_TEMPLATE,
    SITE_URL,
} from "@/lib/constants";
import { DARK_CLASS, DEFAULT_THEME, THEME_COLOR } from "@/lib/theme/constants";
import { themeScript } from "@/lib/theme/script";
import { fontVariables } from "@/app/fonts";

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: { default: SITE_NAME, template: SITE_TITLE_TEMPLATE },
    description: SITE_DESCRIPTION,
};

export const viewport: Viewport = {
    themeColor: THEME_COLOR[DEFAULT_THEME],
    colorScheme: "dark light",
};

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html
            lang="en"
            className={
                DEFAULT_THEME === "dark"
                    ? `${fontVariables} ${DARK_CLASS}`
                    : fontVariables
            }
            suppressHydrationWarning
        >
            <head>
                <script dangerouslySetInnerHTML={{ __html: themeScript }} />
            </head>
            <body>
                <QueryProvider>{children}</QueryProvider>
            </body>
        </html>
    );
}
