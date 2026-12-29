import { ENQUIRY_EMAIL_COPY } from "@/lib/site/constants";
import type {
    Enquiry,
    EnquiryEmail,
    HeldSuspect,
    SuspectReason,
} from "@/lib/types/enquiry";

type ComposeOptions = {
    reference: string;
    fromCaseStudy: boolean;
    suspectReasons: readonly SuspectReason[];
};

const readableKind = (kind: string): string => kind.replaceAll("-", " ");

const block = (enquiry: Enquiry, reference: string): string[] => [
    `${ENQUIRY_EMAIL_COPY.fromLabel}: ${enquiry.name} <${enquiry.email}>`,
    `${ENQUIRY_EMAIL_COPY.kindLabel}: ${readableKind(enquiry.kind)}`,
    `${ENQUIRY_EMAIL_COPY.referenceLabel}: ${reference}`,
    "",
    enquiry.message,
];

export const composeEnquiryEmail = (
    enquiry: Enquiry,
    { reference, fromCaseStudy, suspectReasons }: ComposeOptions,
): EnquiryEmail => {
    const suspect = suspectReasons.length > 0;
    const subject = [
        suspect ? ENQUIRY_EMAIL_COPY.suspectLabel : "",
        `${ENQUIRY_EMAIL_COPY.subjectPrefix}: ${readableKind(enquiry.kind)}, ${enquiry.name}`,
    ]
        .filter(Boolean)
        .join(" ");

    const header = [
        ...(suspect
            ? [`${ENQUIRY_EMAIL_COPY.suspectReasonLabel}: ${suspectReasons.join(", ")}`]
            : []),
        ...(fromCaseStudy ? [`${ENQUIRY_EMAIL_COPY.caseStudyLabel}: yes`] : []),
    ];

    return {
        subject,
        replyTo: enquiry.email,
        textBody: [...header, ...(header.length ? [""] : []), ...block(enquiry, reference)].join("\n"),
    };
};

export const composeDigestEmail = (
    held: readonly HeldSuspect[],
    replyTo: string,
): EnquiryEmail => ({
    subject: `${ENQUIRY_EMAIL_COPY.digestSubject} (${held.length})`,
    replyTo,
    textBody: held
        .map((item) =>
            [
                `${item.receivedAt} · ${ENQUIRY_EMAIL_COPY.suspectReasonLabel}: ${item.reasons.join(", ")}`,
                ...block(item.enquiry, item.reference),
            ].join("\n"),
        )
        .join("\n\n----------\n\n"),
});
