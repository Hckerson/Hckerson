export const TELEMETRY_SERVICE_NAME = "hckerson";

export const TELEMETRY_TRACER = "hckerson";

export const TELEMETRY_SPANS = {
    enquirySubmit: "enquiry.submit",
    enquiryDigest: "enquiry.digest",
    vitalsDigest: "vitals.digest",
} as const;

export const TELEMETRY_ATTRIBUTES = {
    enquiryOutcome: "enquiry.outcome",
    digestExecution: "digest.execution_id",
    digestHeld: "digest.held",
    digestDelivered: "digest.delivered",
    digestSkipped: "digest.skipped",
    digestStoreAlive: "digest.store_alive",
    vitalsBeacons: "vitals.beacons",
    vitalsPreviousBeacons: "vitals.previous_beacons",
    vitalsRows: "vitals.rows",
    vitalsCappedDays: "vitals.capped_days",
    vitalsEmpty: "vitals.empty",
    errorType: "error.type",
} as const;
