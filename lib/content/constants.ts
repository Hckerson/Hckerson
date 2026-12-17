export const AVAILABILITY_KINDS = [
    "job",
    "internship",
    "contract",
    "gig",
    "paid-programme",
] as const;

export const ARRANGEMENTS = ["remote", "relocation", "hybrid"] as const;

export const AVAILABLE_NOW = "now";

export const OPEN_TO_ENQUIRIES = "open to enquiries";

export const PARTIAL_ISO_DATE = /^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/;

export const ISO_DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
