import "server-only";
import { readEnquiryEnv } from "@/lib/enquiry/env";
import { createFormToken } from "@/lib/enquiry/token";

export const issueFormToken = async (now: number = Date.now()): Promise<string> => {
    const env = readEnquiryEnv();
    return env ? createFormToken(env.ENQUIRY_TOKEN_SECRET, now) : "";
};
