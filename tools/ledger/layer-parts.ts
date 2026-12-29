export const PRIMITIVE_LAYER = 3;

export const LAYER_PARTS: Readonly<Record<number, readonly string[]>> = {
    4: ["wordmark", "logo mark", "favicon", "share image"],
    5: [
        "stat cell",
        "stat strip",
        "data table",
        "page intro",
        "empty state",
        "key-value list",
        "filter bar",
        "skeleton",
    ],
    6: ["status", "priority", "presence", "role", "plan", "label chip"],
    7: ["row"],
    8: ["list", "modal", "drawer", "menu"],
    9: [
        "hero",
        "feature band",
        "proof band",
        "rail",
        "pricing block",
        "dashboard region",
    ],
    10: ["header", "status band", "filters", "table", "list", "detail rail"],
    11: ["page"],
    12: [
        "sidebar",
        "topbar",
        "header",
        "footer",
        "navigation",
        "command palette",
        "account menu",
    ],
    13: ["portal layout"],
    14: ["root layout"],
};
