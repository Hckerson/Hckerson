export interface TopicUse {
    kind: string;
    usedBy: string;
}

const PAGE = "pagecraft (ui-sources)";
const STAGE = "stagecraft";
const STACK = "stackcraft";
const AUDIT = "auditcraft";

export const SUBGROUPS = [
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

export const TOPICS: Record<string, TopicUse> = {
    "Charts, tables & canvases": { kind: "package", usedBy: `${PAGE}, ${STACK}` },
    "Agent interfaces": { kind: "library", usedBy: PAGE },
    "Micro-interactions": { kind: "library", usedBy: `${PAGE}, ${STAGE}` },
    "Component libraries": { kind: "library", usedBy: PAGE },
    "Headless primitives": { kind: "package", usedBy: `${PAGE}, ${STACK}` },
    "Moodboards & visual search": { kind: "reference", usedBy: `${STAGE}, ${PAGE}` },
    "Brand & visual systems": { kind: "reference", usedBy: `${PAGE} layer 4, ${STAGE}` },
    "Game & HUD UI": { kind: "reference", usedBy: STAGE },
    "Interaction references": { kind: "reference", usedBy: `${STAGE}, ${PAGE}` },
    "App & flow libraries": { kind: "reference", usedBy: PAGE },
    "Web galleries": { kind: "reference", usedBy: `${STAGE}, ${PAGE}` },
    Whiteboards: { kind: "authoring app", usedBy: `${STAGE} concept, ${PAGE}` },
    "Digital fashion": { kind: "authoring app", usedBy: `${STAGE}, ${PAGE}` },
    "Node & generative": { kind: "authoring app", usedBy: `${STAGE}, ${PAGE}` },
    "Scanning & splats": { kind: "authoring app", usedBy: `${STAGE}, ${PAGE}` },
    "3D & spatial": { kind: "authoring app", usedBy: `${STAGE}, ${PAGE}` },
    "Motion design": { kind: "authoring app", usedBy: `${STAGE}, ${PAGE}` },
    "Interface canvases": { kind: "authoring app", usedBy: PAGE },
    Deploy: { kind: "service", usedBy: STACK },
    "WebGL & shaders": { kind: "package", usedBy: `${STAGE}, ${STACK}` },
    "Animation engines": { kind: "package", usedBy: `${STAGE}, ${STACK}` },
    "MCP & agent context": { kind: "agent tooling", usedBy: STACK },
    "Coding agents": { kind: "agent tooling", usedBy: STACK },
    "Editors & terminals": { kind: "desktop app", usedBy: STACK },
    "Frameworks & runtimes": { kind: "package", usedBy: STACK },
    "Performance & accessibility": { kind: "web tool", usedBy: `${AUDIT}, ${STAGE}` },
    "Code & product shots": { kind: "web tool", usedBy: STAGE },
    "SVG & images": { kind: "web tool", usedBy: `${PAGE} layer 4, ${STAGE}` },
    "CSS & type": { kind: "web tool", usedBy: `${PAGE} layers 1-2` },
    "Color & contrast": { kind: "web tool", usedBy: `${PAGE} layer 1, ${AUDIT}` },
    "Motion & easing": { kind: "web tool", usedBy: `${STAGE}, ${PAGE} layer 1` },
    Audio: { kind: "asset source", usedBy: STAGE },
    "Textures, models & photo": { kind: "asset source", usedBy: STAGE },
    "Color systems": { kind: "asset source", usedBy: `${PAGE} layer 1` },
    Illustration: { kind: "asset source", usedBy: `${PAGE}, ${STAGE}` },
    "Icons & emoji": { kind: "asset source", usedBy: `${PAGE} layer 4, ${STACK}` },
    Typefaces: { kind: "asset source", usedBy: `${PAGE} layer 4, ${STACK}` },
    "Patterns & guidelines": { kind: "reading", usedBy: `${PAGE} baselines, ${AUDIT}` },
    "Courses & books": { kind: "reading", usedBy: `${PAGE}, ${STAGE}` },
    "Essays & craft": { kind: "reading", usedBy: `${PAGE}, ${STAGE}` },
    Browsers: { kind: "desktop app", usedBy: STACK },
    "AI assistants": { kind: "service", usedBy: STACK },
    "Notes & organization": { kind: "desktop app", usedBy: STACK },
    "Recording & video": { kind: "desktop app", usedBy: `${STAGE} capture, ${STACK}` },
    "Launchers & productivity": { kind: "desktop app", usedBy: STACK },
};

export const UNKNOWN_TOPIC: TopicUse = { kind: "unsorted", usedBy: "review" };
