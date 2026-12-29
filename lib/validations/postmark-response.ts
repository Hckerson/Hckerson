import { z } from "zod";

export const postmarkResponseSchema = z.object({
    ErrorCode: z.number(),
    Message: z.string(),
    MessageID: z.string().optional(),
});
