import { availability } from "@/lib/data/availability";
import { SITE_LABELS } from "@/lib/site/constants";
import type { Availability, AvailabilityEntry } from "@/lib/types/availability";

export type AvailabilityView =
    | { hasEntries: true; entries: AvailabilityEntry[]; updated: string }
    | { hasEntries: false; fallback: string; updated: string };

export const readAvailability = (
    record: Availability = availability,
): AvailabilityView =>
    record.openTo.length > 0
        ? { hasEntries: true, entries: record.openTo, updated: record.updated }
        : {
              hasEntries: false,
              fallback: SITE_LABELS.openToEnquiries,
              updated: record.updated,
          };
