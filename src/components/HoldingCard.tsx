import type { HoldingResult } from "../types";

function toneFor(label: string): "good" | "warn" | "risk" | "neutral" {
  const map: Record<string, "good" | "warn" | "risk" | "neutral"> = {
    "Climate Leader":    "good",
    "Improving":         "warn",
    "Mixed":             "warn",
    "Needs Improvement": "warn",
    "High Climate Risk": "risk",
  };
  return map[label] ?? "neutral";
}

const ACCENT: Record<string, string> = {
  good:    "var(--good)",
  warn:    "var(--warn)",
  risk:    "var(--risk)",
  neutral: "var(--muted)",
};
const ACCENT_SOFT: Record<string, string> = {
  good:    "var(--good-soft)",
  warn:    "var(--warn-soft)",
  risk:    "var(--risk-soft)",
  neutral: "var(--bg-soft)",
};
const ACCENT_INK: Record<string, string> = {
  good:    "var(--good-ink)",
  warn:    "var(--warn-ink)",
  risk:    "var(--risk-ink)",
  neutral: "var(--ink)",
};
const EMOJI: Record<string, string> = {
  good: "🌱", warn: "⚠️", risk: "🚫", neutral: "—",
};

function TickerMark({ ticker, tone }: { ticker: string; tone: string }) {
  return (
    <div
      style={{
        width: 44, height: 44, borderRadius: 10,
        background: ACCENT_SOFT[tone],
        color: ACCENT_INK[tone],
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        fontFamily: "var(--font-mono)",
        fontSize: 12, fontWeight: 600, letterSpacing: "0.02em",
        flex: "none",
        border: `1px solid color-mix(in oklch, ${ACCENT_INK[tone]} 12%, transparent)`,
      }}
    >
      {ticker.length <= 4 ? ticker : ticker.slice(0, 3)}
    </div>
  );
}

function ScoreBar({ score, tone }: { score: number; tone: string }) {
  return (
    <div style={{ width: 120 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span className="t-xs muted" style={{ whiteSpace: "nowrap" }}>Climate score</span>
        <span className="mono tnum" style={{ fontSize: 11.5, color: ACCENT[tone] }}>{score}/100</span>
      </div>
      <div style={{ height: 4, background: "var(--line-2)", borderRadius: 2, overflow: "hidden" }}>
        <div style={{ width: score + "%", height: "100%", background: ACCENT[tone] }} />
      </div>
    </div>
  );
}

const ALT_NAMES: Record<string, string> = {
  NEE: "NextEra Energy", ENPH: "Enphase Energy", FSLR: "First Solar",
  BEP: "Brookfield Renewable", ICLN: "iShares Clean Energy",
  ESGU: "iShares ESG", TSLA: "Tesla",
};

function Alternatives({ ticker, alts }: { ticker: string; alts: string[] }) {
  return (
    <div
      style={{
        borderTop: "1px solid var(--line)",
        background: "color-mix(in oklch, var(--good-soft) 35%, var(--surface))",
        padding: "14px 22px 14px 26px",
        display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, minWidth: 200 }}>
        <span
          style={{
            width: 26, height: 26, borderRadius: 999,
            background: "var(--good)", color: "white",
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            fontSize: 13, fontWeight: 600, flex: "none",
          }}
          aria-hidden="true"
        >
          ↺
        </span>
        <div>
          <div className="t-eyebrow" style={{ color: "var(--good-ink)" }}>A friendly nudge</div>
          <div style={{ fontSize: 14, color: "var(--good-ink)", marginTop: 2 }}>
            Want the same exposure with less climate risk? Try one of these instead of <strong>{ticker}</strong>.
          </div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        {alts.map((a) => (
          <div
            key={a}
            style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "6px 12px 6px 8px",
              background: "var(--surface)",
              border: "1px solid color-mix(in oklch, var(--good) 25%, var(--line))",
              borderRadius: 999,
            }}
          >
            <span
              style={{
                width: 18, height: 18, borderRadius: 6,
                background: "var(--good-soft)", color: "var(--good-ink)",
                display: "inline-flex", alignItems: "center", justifyContent: "center",
                fontSize: 10, fontFamily: "var(--font-mono)", fontWeight: 600,
              }}
            >
              ↑
            </span>
            <span className="mono" style={{ fontSize: 12, fontWeight: 500 }}>{a}</span>
            {ALT_NAMES[a] && <span className="t-xs muted">{ALT_NAMES[a]}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

interface Props {
  holding: HoldingResult;
}

export default function HoldingCard({ holding }: Props) {
  const tone = toneFor(holding.climate_label);
  const accent = ACCENT[tone];
  const isRisk = holding.climate_label === "High Climate Risk";

  return (
    <article
      className="card"
      style={{
        padding: 0, overflow: "hidden", position: "relative",
        borderColor: isRisk ? "color-mix(in oklch, var(--risk) 30%, var(--line))" : "var(--line)",
      }}
    >
      {/* left accent stripe */}
      <span
        style={{
          position: "absolute", left: 0, top: 0, bottom: 0,
          width: 3, background: accent,
        }}
      />

      <div className="hc-row">
        {/* identity */}
        <div style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 0 }}>
          <TickerMark ticker={holding.ticker} tone={tone} />
          <div style={{ minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 2 }}>
              <span style={{ fontWeight: 500, fontSize: 16 }}>{holding.name}</span>
              <span className="mono muted-2" style={{ fontSize: 11.5 }}>{holding.ticker}</span>
            </div>
            <div className="t-xs muted">{holding.sector}</div>
          </div>
        </div>

        {/* label + reason */}
        <div style={{ minWidth: 0 }}>
          <span className={"chip chip-" + (tone === "neutral" ? "line" : tone)}>
            <span aria-hidden="true">{EMOJI[tone]}</span> {holding.climate_label}
          </span>
          <p style={{ margin: "8px 0 0", fontSize: 13.5, lineHeight: 1.5, color: "var(--ink-2)" }}>
            {holding.consumer_reason}
          </p>
        </div>

        {/* weight + score */}
        <div
          className="hc-meta"
          style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 12, minWidth: 132 }}
        >
          <div style={{ textAlign: "right" }}>
            <div className="t-xs muted">Weight</div>
            <div className="mono tnum" style={{ fontSize: 22, fontWeight: 500, letterSpacing: "-0.015em" }}>
              {Math.round(holding.weight * 100)}%
            </div>
          </div>
          <ScoreBar score={holding.climate_score} tone={tone} />
        </div>
      </div>

      {/* alternatives — only for high-risk holdings */}
      {isRisk && holding.alternatives.length > 0 && (
        <Alternatives ticker={holding.ticker} alts={holding.alternatives} />
      )}
    </article>
  );
}
