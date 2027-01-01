"use client";

import { Icon } from "@/components/ui/icon";
import { useTheme } from "@/lib/hooks/use-theme";
import { SITE_LABELS } from "@/lib/site/constants";

export function ThemeToggle() {
    const { theme, setTheme } = useTheme();
    const isLight = theme === "light";

    return (
        <button
            type="button"
            aria-pressed={isLight}
            onClick={() => setTheme(isLight ? "dark" : "light")}
            className="size-touch-min bg-card text-text-muted duration-fast hover:bg-wash-hover hover:text-text flex items-center justify-center rounded-full transition-colors md:bg-transparent"
        >
            <span className="sr-only">{SITE_LABELS.lightTheme}</span>
            <Icon name="light" className="size-5 md:size-6" />
        </button>
    );
}
