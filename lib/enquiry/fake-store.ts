import type { EnquiryStore } from "@/lib/enquiry/store";
import type { HeldSuspect } from "@/lib/types/enquiry";

export type FakeStoreOptions = { allow?: boolean; suspectSlots?: number };

export const createFakeStore = ({ allow = true, suspectSlots = 3 }: FakeStoreOptions = {}) => {
    const marks = new Set<string>();
    const held: HeldSuspect[] = [];
    const metrics: string[] = [];
    const runs = new Set<string>();
    let slotsUsed = 0;

    const store: EnquiryStore = {
        allowSubmission: async () => allow,
        claimDuplicateMark: async (fingerprint) => {
            if (marks.has(fingerprint)) return false;
            marks.add(fingerprint);
            return true;
        },
        releaseDuplicateMark: async (fingerprint) => {
            marks.delete(fingerprint);
        },
        takeSuspectSlot: async () => {
            slotsUsed += 1;
            return slotsUsed <= suspectSlots;
        },
        holdSuspect: async (item) => {
            held.push(item);
            return true;
        },
        claimDigestRun: async (executionId) => {
            if (runs.has(executionId)) return false;
            runs.add(executionId);
            return true;
        },
        drainHeldSuspects: async () => held.splice(0, held.length),
        countMetric: async (kind) => {
            metrics.push(kind);
        },
        ping: async () => true,
    };

    return { store, marks, held, metrics };
};
