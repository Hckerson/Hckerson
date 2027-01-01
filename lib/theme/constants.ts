export const THEMES = ["light", "dark", "system"] as const;

export const DEFAULT_THEME = "dark";

export const THEME_STORAGE_KEY = "theme";

export const THEME_CHANGE_EVENT = "theme-change";

export const DARK_CLASS = "dark";

export const LIGHT_CLASS = "light";

export const DARK_QUERY = "(prefers-color-scheme: dark)";

export const THEME_COLOR = { light: "#e9e9e9", dark: "#0c0c0d" } as const;
