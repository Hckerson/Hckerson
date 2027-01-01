import { AVAILABLE_NOW, OPEN_TO_ENQUIRIES } from "@/lib/content/constants";
import { AVAILABILITY_KIND_LABELS, MONTH_LABELS } from "@/lib/home/constants";
import type { AvailabilityEntry, AvailabilityLine } from "@/lib/types/availability";

const formatPartialDate = (value: string): string => {
    const [year, month] = value.split("-");
    const label = month ? MONTH_LABELS[Number(month) - 1] : undefined;
    return label ? `${label} ${year}` : (year ?? value);
};

export const formatDay = (value: string): string => {
    const [year, month, day] = value.split("-");
    const label = month ? MONTH_LABELS[Number(month) - 1] : undefined;
    return label && day ? `${Number(day)} ${label} ${year}` : value;
};

const describeWhen = (entry: AvailabilityEntry): string => {
    if (entry.from === AVAILABLE_NOW) return "Open now";
    if (entry.from === OPEN_TO_ENQUIRIES) return "Open to enquiries";
    const from = formatPartialDate(entry.from);
    return entry.until ? `${from} – ${formatPartialDate(entry.until)}` : `From ${from}`;
};

export const describeAvailability = (entry: AvailabilityEntry): AvailabilityLine => ({
    title: AVAILABILITY_KIND_LABELS[entry.kind],
    detail: [describeWhen(entry), entry.arrangement.join(" or "), entry.terms]
        .filter(Boolean)
        .join(" · "),
});
