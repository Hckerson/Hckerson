import { z } from "zod";
import { BEACON_METRICS } from "@/lib/site/constants";

export const beaconSchema = z.object({ kind: z.enum(BEACON_METRICS) });
