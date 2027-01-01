import { describe, expect, it } from "vitest";
import { parseBeaconDay } from "@/lib/metrics/vital-histogram";
import { composeVitalsDigestEmail } from "@/lib/metrics/vitals-digest-email";
import { buildVitalsReport } from "@/lib/metrics/vital-summary";

const CAP = 2000;

const currentDays = [
    parseBeaconDay("2026-12-28", { beacons: 120, "LCP|/|2000": 30, "LCP|/|2500": 40, "LCP|/|3000": 10, "LCP|/|5000": 4, "INP|/|100": 50, "INP|/|300": 6, "CLS|/|0.05": 80 }),
    parseBeaconDay("2026-12-29", { beacons: 2000, "LCP|/|2500": 20, "INP|/|200": 9 }),
    parseBeaconDay("2026-12-30", { beacons: 40, "LCP|/writing/[slug]|1500": 6 }),
];
const previousDays = [parseBeaconDay("2026-12-21", { beacons: 90, "LCP|/|3000": 50, "LCP|/|2500": 20, "CLS|/|0.15": 25 })];

describe("composeVitalsDigestEmail", () => {
    it("writes the fortnight, the cap days, the Chromium note and each route's vitals", () => {
        const email = composeVitalsDigestEmail(buildVitalsReport(currentDays, previousDays, CAP), "owner@example.com", { cap: CAP, minSamples: 20 });
        expect(email.subject).toBe("Field Core Web Vitals: 2026-12-28 to 2026-12-30");
        expect(email.replyTo).toBe("owner@example.com");
        expect(email.textBody).toMatchInlineSnapshot(`
          "Field Core Web Vitals, 2026-12-28 to 2026-12-30 (UTC), beside 2026-12-21 to 2026-12-21.
          Beacons: 2160 this week, 90 last week.
          Days that hit the daily beacon cap (2000): 2026-12-29 (beacons after the cap were dropped, so those days undercount)
          These numbers are Chromium-weighted: Firefox and Safari send no soft navigations, so per-route figures lean on Chromium visitors.

          /
            LCP this week: n 104, p75 2000-2500 ms, good 87%, needs improvement 10%, poor 4%
            LCP last week: n 70, p75 2500-3000 ms, good 29%, needs improvement 71%, poor 0%
            INP this week: n 65, p75 50-100 ms, good 91%, needs improvement 9%, poor 0%
            INP last week: no samples
            CLS this week: n 80, p75 0.025-0.05, good 100%, needs improvement 0%, poor 0%
            CLS last week: n 25, p75 0.1-0.15, good 0%, needs improvement 100%, poor 0%

          /writing/[slug]
            LCP this week: n 6, too few samples (under 20)
            LCP last week: no samples"
        `);
    });

    it("says none when no day hit the cap", () => {
        const email = composeVitalsDigestEmail(buildVitalsReport(previousDays, previousDays, CAP), "owner@example.com", { cap: CAP });
        expect(email.textBody).toContain("Days that hit the daily beacon cap (2000): none");
    });
});
