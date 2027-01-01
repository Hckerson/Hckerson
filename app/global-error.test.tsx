import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import GlobalError from "@/app/global-error";
import { CONTACT_EMAIL, STATUS_COPY } from "@/lib/site/status-constants";

describe("root error page", () => {
    it("renders the recovery panel with its title and noindex", async () => {
        const screen = await render(<GlobalError retry={() => {}} />, {
            container: document.documentElement,
        });

        await expect
            .element(screen.getByRole("heading", { level: 1 }))
            .toHaveTextContent(STATUS_COPY.serverError.title);
        await expect
            .element(screen.getByRole("link", { name: CONTACT_EMAIL }))
            .toBeVisible();
        await expect
            .poll(() => document.title)
            .toBe(STATUS_COPY.serverError.title);
        expect(
            document
                .querySelector('meta[name="robots"]')
                ?.getAttribute("content"),
        ).toBe("noindex");
    });
});
