import { afterEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { ServerErrorPanel } from "@/components/site/server-error-panel";
import { SITE_LABELS } from "@/lib/site/constants";
import { CONTACT_EMAIL, STATUS_COPY } from "@/lib/site/status-constants";

afterEach(() => {
    vi.restoreAllMocks();
});

describe("ServerErrorPanel", () => {
    it("moves focus to the error heading on mount", async () => {
        const screen = await render(<ServerErrorPanel retry={() => {}} />);
        const heading = screen.getByRole("heading", {
            level: 1,
            name: STATUS_COPY.serverError.title,
        });

        await expect.element(heading).toHaveFocus();
    });

    it("offers the direct email route", async () => {
        const screen = await render(<ServerErrorPanel retry={() => {}} />);

        await expect
            .element(screen.getByRole("link", { name: CONTACT_EMAIL }))
            .toHaveAttribute("href", `mailto:${CONTACT_EMAIL}`);
    });

    it("calls retry and shows progress while it runs", async () => {
        let finish: () => void = () => {};
        const retry = vi.fn(
            () =>
                new Promise<void>((resolve) => {
                    finish = resolve;
                }),
        );
        const screen = await render(<ServerErrorPanel retry={retry} />);
        const button = screen.getByRole("button", {
            name: SITE_LABELS.tryAgain,
        });

        await button.click();

        expect(retry).toHaveBeenCalledOnce();
        const busy = screen.getByRole("button", {
            name: STATUS_COPY.serverError.retrying,
        });
        await expect.element(busy).toHaveAttribute("aria-busy", "true");
        await expect.element(busy).toBeDisabled();

        finish();

        await expect
            .element(screen.getByRole("button", { name: SITE_LABELS.tryAgain }))
            .toBeEnabled();
    });

    it("copies the email address", async () => {
        const writeText = vi
            .spyOn(navigator.clipboard, "writeText")
            .mockResolvedValue();
        const screen = await render(<ServerErrorPanel retry={() => {}} />);

        await userEvent.click(
            screen.getByRole("button", { name: SITE_LABELS.copyEmail }),
        );

        expect(writeText).toHaveBeenCalledWith(CONTACT_EMAIL);
        await expect
            .element(screen.getByRole("button", { name: SITE_LABELS.copied }))
            .toBeVisible();
    });
});
