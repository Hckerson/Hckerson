import { CONTACT_ROUTE, HOME_ROUTE, WORK_ROUTE } from "@/lib/constants";

export const CONTACT_EMAIL = "emmanueladeribigbe415@gmail.com";

export const STATUS_COPY = {
    notFound: {
        title: "Not found",
        code: "404",
        lead: "This page doesn't exist, or it moved. Try one of these instead.",
    },
    serverError: {
        title: "Something went wrong",
        code: "500",
        lead: "The page failed to load. Try again, or email me directly at",
    },
} as const;

export const NOT_FOUND_LINKS = [
    { href: HOME_ROUTE, label: "Home" },
    { href: WORK_ROUTE, label: "Work" },
    { href: CONTACT_ROUTE, label: "Contact" },
] as const;
