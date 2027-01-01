import {
    SHARE_CARD_COLORS as C,
    SHARE_CARD_PANEL,
    type ShareCardChip,
} from "@/lib/brand/share-card";

type ShareCardProps = {
    name: string;
    pitch: string;
    status: string;
    chips: readonly ShareCardChip[];
    monogramSrc: string;
    ringsSrc: string;
};

export function ShareCard({ name, pitch, status, chips, monogramSrc, ringsSrc }: ShareCardProps) {
    return (
        <div
            style={{
                width: "100%",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                gap: 14,
                padding: "34px 40px",
                background: C.background,
                color: C.text,
                fontFamily: "Inter",
            }}
        >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <img src={monogramSrc} width={44} height={44} alt="" />
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        background: C.card,
                        borderRadius: 999,
                        padding: "12px 22px",
                        fontSize: 20,
                        color: C.textSecondary,
                    }}
                >
                    <div style={{ width: 10, height: 10, borderRadius: 999, background: C.success }} />
                    {status}
                </div>
            </div>
            <div
                style={{
                    flex: 1,
                    display: "flex",
                    position: "relative",
                    overflow: "hidden",
                    background: C.card,
                    borderRadius: 22,
                }}
            >
                <img
                    src={ringsSrc}
                    width={SHARE_CARD_PANEL.width}
                    height={SHARE_CARD_PANEL.height}
                    alt=""
                    style={{ position: "absolute", left: 0, top: 0 }}
                />
                <div
                    style={{
                        position: "absolute",
                        left: 44,
                        right: 44,
                        bottom: 40,
                        display: "flex",
                        flexDirection: "column",
                    }}
                >
                    <div style={{ fontSize: 80, fontWeight: 500, letterSpacing: -2.4 }}>{name}</div>
                    <div
                        style={{
                            marginTop: 10,
                            maxWidth: 920,
                            fontSize: 26,
                            lineHeight: 1.6,
                            color: C.textSecondary,
                        }}
                    >
                        {pitch}
                    </div>
                </div>
            </div>
            <div style={{ display: "flex", gap: 12 }}>
                {chips.map((chip) => (
                    <div
                        key={chip.strong}
                        style={{
                            flex: 1,
                            display: "flex",
                            justifyContent: "center",
                            padding: "14px 0",
                            background: C.card,
                            borderRadius: 999,
                            fontSize: 21,
                            color: C.textMuted,
                            whiteSpace: "pre",
                        }}
                    >
                        {chip.before}
                        <span style={{ color: C.text, fontWeight: 500 }}>{chip.strong}</span>
                        {chip.after}
                    </div>
                ))}
            </div>
        </div>
    );
}
