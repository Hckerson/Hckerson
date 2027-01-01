import "server-only";
import { WORK_ROUTE } from "@/lib/constants";
import { ROUTE_META } from "@/lib/site/constants";
import { collectionPageJsonLd } from "@/lib/utils/structured-data";

export const workJsonLd = (): Record<string, unknown> =>
    collectionPageJsonLd(
        ROUTE_META.work.title,
        ROUTE_META.work.description,
        WORK_ROUTE,
    );
