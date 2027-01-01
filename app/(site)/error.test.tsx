import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import ErrorPage from "@/app/(site)/error";
import { STATUS_COPY } from "@/lib/site/status-constants";

describe("route error page", () => {
    it("sets the title and noindex and shows the recovery panel", async () => {
        const screen = await render(<ErrorPage retry={() => {}} />);

        await expect
            .element(screen.getByRole("heading", { level: 1 }))
            .toHaveTextContent(STATUS_COPY.serverError.title);
        await expect
            .poll(() => document.title)
            .toBe(STATUS_COPY.serverError.title);
        expect(
            document.head
                .querySelector('meta[name="robots"]')
                ?.getAttribute("content"),
        ).toBe("noindex");
    });
});
