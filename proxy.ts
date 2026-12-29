import { type NextFetchEvent, type NextRequest, NextResponse } from "next/server";
import { isCountedDownload } from "@/lib/metrics/resume-download";
import { createMetricCounter } from "@/lib/metrics/store";

export const proxy = (request: NextRequest, event: NextFetchEvent): NextResponse => {
    if (isCountedDownload(request)) {
        const count = createMetricCounter();
        if (count) event.waitUntil(count("resume-download", new Date()));
    }
    return NextResponse.next();
};

export const config = { matcher: "/resume.pdf" };
