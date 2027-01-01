const PAGE = "pagecraft (ui-sources)";
const STACK = "stackcraft";
const AUDIT = "auditcraft";
const OWNER = "reading for the owner";

export const SECTIONS = [
    "components",
    "look",
    "design",
    "build",
    "tools",
    "assets",
    "learn",
    "desk",
    "people",
] as const;

export type Subgroup = (typeof SECTIONS)[number];

export const SUBGROUPS: readonly Subgroup[] = ["components", "look", "design", "build", "tools", "assets", "learn", "desk", "people"];

export const UNSORTED = "Unsorted";

export interface TopicUse {
    kind: string;
    usedBy: string;
    subgroup: Subgroup;
    niches?: readonly string[];
}

export const TOPIC_ALIASES: Record<string, string> = {
    "Micro-interactions": "Motion components",
    "Charts, tables & canvases": "Data & canvases",
};

export const TOPICS: Record<string, TopicUse> = {
    "Headless primitives": { kind: "package", usedBy: `${PAGE}, ${STACK}`, subgroup: "components", niches: ["Command palette"] },
    "Component libraries": {
        kind: "library",
        usedBy: PAGE,
        subgroup: "components",
        niches: ["Copy-and-own base", "Community registry", "Design system", "Dense app components", "Experimental lab", "Textured, tactile"],
    },
    "Motion components": {
        kind: "library",
        usedBy: PAGE,
        subgroup: "components",
        niches: ["Control micro-interactions", "Transitions", "Motion kits", "Icon morphing", "Loaders"],
    },
    "Effects & backgrounds": {
        kind: "library",
        usedBy: PAGE,
        subgroup: "components",
        niches: ["Text and background effects", "Hero effects"],
    },
    "Blocks & sections": {
        kind: "library",
        usedBy: PAGE,
        subgroup: "components",
        niches: ["Tweakable blocks", "Marketing blocks", "App and marketing block libraries"],
    },
    "Page templates": { kind: "library", usedBy: PAGE, subgroup: "components" },
    "Agent interfaces": {
        kind: "library",
        usedBy: PAGE,
        subgroup: "components",
        niches: ["Chat primitives", "Traces and approvals", "Chat states, framework-agnostic", "Thinking indicators", "In-app copilots"],
    },
    "Data & canvases": {
        kind: "package",
        usedBy: `${PAGE}, ${STACK}`,
        subgroup: "components",
        niches: ["Charts", "Live charts", "Node editors", "Whiteboard canvases", "Code playgrounds"],
    },
    "Web galleries": { kind: "reference", usedBy: PAGE, subgroup: "look" },
    "App & flow libraries": { kind: "reference", usedBy: PAGE, subgroup: "look" },
    "Interaction references": { kind: "reference", usedBy: PAGE, subgroup: "look" },
    "Game & HUD UI": { kind: "reference", usedBy: PAGE, subgroup: "look" },
    "Brand & visual systems": { kind: "reference", usedBy: `${PAGE} layer 4`, subgroup: "look", niches: ["Design archive"] },
    "Moodboards & visual search": { kind: "reference", usedBy: PAGE, subgroup: "look" },
    "Interface canvases": { kind: "authoring app", usedBy: PAGE, subgroup: "design" },
    "Motion design": { kind: "authoring app", usedBy: PAGE, subgroup: "design" },
    "3D & spatial": { kind: "authoring app", usedBy: PAGE, subgroup: "design" },
    "Scanning & splats": { kind: "authoring app", usedBy: PAGE, subgroup: "design" },
    "Node & generative": { kind: "authoring app", usedBy: PAGE, subgroup: "design" },
    "Digital fashion": { kind: "authoring app", usedBy: PAGE, subgroup: "design" },
    Whiteboards: { kind: "authoring app", usedBy: PAGE, subgroup: "design" },
    "Frameworks & runtimes": { kind: "package", usedBy: STACK, subgroup: "build" },
    "JS toolchain": { kind: "package", usedBy: STACK, subgroup: "build" },
    "Editors & terminals": { kind: "desktop app", usedBy: STACK, subgroup: "build" },
    "Coding agents": { kind: "agent tooling", usedBy: STACK, subgroup: "build" },
    "AI app builders": { kind: "agent tooling", usedBy: STACK, subgroup: "build" },
    "MCP & agent context": { kind: "agent tooling", usedBy: STACK, subgroup: "build" },
    "Animation engines": {
        kind: "package",
        usedBy: `${PAGE}, ${STACK}`,
        subgroup: "build",
        niches: ["Timelines and scroll", "React springs and layout", "Smooth scroll"],
    },
    "WebGL & shaders": { kind: "package", usedBy: `${PAGE}, ${STACK}`, subgroup: "build" },
    "3D asset pipeline": { kind: "package", usedBy: `${PAGE}, ${STACK}`, subgroup: "build" },
    Deploy: { kind: "service", usedBy: STACK, subgroup: "build" },
    "Backend & data services": { kind: "service", usedBy: STACK, subgroup: "build" },
    "Motion & easing": { kind: "web tool", usedBy: `${PAGE} layer 1`, subgroup: "tools", niches: ["Easing editors"] },
    "CSS & type": { kind: "web tool", usedBy: `${PAGE} layers 1-2`, subgroup: "tools", niches: ["Shadows", "Radii"] },
    "Color & contrast": { kind: "web tool", usedBy: `${PAGE} layer 1, ${AUDIT}`, subgroup: "tools", niches: ["Theme generators"] },
    "SVG & images": { kind: "web tool", usedBy: `${PAGE} layer 4`, subgroup: "tools", niches: ["Share images"] },
    "Code & product shots": { kind: "web tool", usedBy: PAGE, subgroup: "tools", niches: ["Interface shots"] },
    "Performance & accessibility": { kind: "web tool", usedBy: AUDIT, subgroup: "tools" },
    Typefaces: {
        kind: "asset source",
        usedBy: `${PAGE} layer 4, ${STACK}`,
        subgroup: "assets",
        niches: ["Free foundry", "Curated free list", "Open-source library"],
    },
    "Icons & emoji": {
        kind: "asset source",
        usedBy: `${PAGE} layer 4, ${STACK}`,
        subgroup: "assets",
        niches: ["Icon sets", "Icon search", "Brand logos"],
    },
    Illustration: { kind: "asset source", usedBy: PAGE, subgroup: "assets", niches: ["Characters", "Generated avatars"] },
    "Color systems": { kind: "asset source", usedBy: `${PAGE} layer 1`, subgroup: "assets" },
    "Textures, models & photo": { kind: "asset source", usedBy: PAGE, subgroup: "assets", niches: ["Stock photography"] },
    Audio: { kind: "asset source", usedBy: PAGE, subgroup: "assets" },
    "UI sound libraries": { kind: "package", usedBy: `${PAGE}, ${STACK}`, subgroup: "assets" },
    "Essays & craft": { kind: "reading", usedBy: OWNER, subgroup: "learn" },
    "Courses & books": { kind: "reading", usedBy: OWNER, subgroup: "learn" },
    "Patterns & guidelines": { kind: "reading", usedBy: AUDIT, subgroup: "learn" },
    "Design-system indexes": { kind: "reference", usedBy: `${PAGE}, ${AUDIT}`, subgroup: "learn" },
    "Launchers & productivity": { kind: "desktop app", usedBy: STACK, subgroup: "desk" },
    "Recording & video": { kind: "desktop app", usedBy: STACK, subgroup: "desk" },
    Screenshots: { kind: "desktop app", usedBy: STACK, subgroup: "desk" },
    "Video editing": { kind: "desktop app", usedBy: STACK, subgroup: "desk" },
    "Notes & organization": { kind: "desktop app", usedBy: STACK, subgroup: "desk" },
    "Project management": { kind: "service", usedBy: STACK, subgroup: "desk" },
    "AI assistants": { kind: "service", usedBy: STACK, subgroup: "desk" },
    Browsers: { kind: "desktop app", usedBy: STACK, subgroup: "desk" },
    "Interaction & motion": { kind: "person", usedBy: OWNER, subgroup: "people" },
    "CSS & layout": { kind: "person", usedBy: OWNER, subgroup: "people" },
    "WebGL & creative": { kind: "person", usedBy: OWNER, subgroup: "people" },
    "Systems & tooling": { kind: "person", usedBy: OWNER, subgroup: "people" },
    "Teaching & writing": { kind: "person", usedBy: OWNER, subgroup: "people" },
};
