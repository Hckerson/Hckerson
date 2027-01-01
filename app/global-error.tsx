"use client";

import "@/styles/globals.css";
import { ServerErrorPanel } from "@/components/site/server-error-panel";
import { STATUS_COPY } from "@/lib/site/status-constants";
import { themeScript } from "@/lib/theme/script";
import { fontVariables } from "@/app/fonts";

export default function GlobalError({ retry }: { retry: () => void }) {
    return (
        <html lang="en" className={fontVariables} suppressHydrationWarning>
            <head>
                <title>{STATUS_COPY.serverError.title}</title>
                <meta name="robots" content="noindex" />
                <script dangerouslySetInnerHTML={{ __html: themeScript }} />
            </head>
            <body className="bg-background">
                <ServerErrorPanel retry={retry} />
            </body>
        </html>
    );
}
