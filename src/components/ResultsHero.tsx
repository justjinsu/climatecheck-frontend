import type { PortfolioSummary } from "../types";

const GRADE_COLOR: Record<string, string> = {
  A: "var(--good)", B: "var(--good)",
  C: "var(--warn)",
  D: "var(--risk)", F: "var(--risk)",
};
const GRADE_SOFT: Record<string, string> = {
  A: "var(--good-soft)", B: "var(--good-soft)",
  C: "var(--warn-soft)",
  D: "var(--risk-soft)", F: "var(--risk-soft)",
};

function CountRow({ label, count, color }: { label: string; count: number; color: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ width: 8, height: 8, borderRadius: 999, background: color, flex: "none" }} />
      <div style={{ flex: 1, height: 3, background: color, borderRadius: 2, opacity: 0.3 + (count / 10) * 0.7 }} />
      <span className="mono tnum" style={{ fontSize: 12, color: "var(--ink-2)", minWidth: 16, textAlign: "right" }}>
        {count}
      </span>
      <span className="t-xs muted" style={{ minWidth: 80 }}>{label}</span>
    </div>
  );
}

function GradeBlock({ summary }: { summary: PortfolioSummary }) {
  const g = summary.portfolio_grade;
  const gc = GRADE_COLOR[g] ?? "var(--muted)";
  const gs = GRADE_SOFT[g] ?? "var(--bg-soft)";

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, minWidth: 140 }}>
      {/* circle */}
      <div
        style={{
          width: 140, height: 140, borderRadius: "50%",
          background: `radial-gradient(circle at 38% 36%, ${gs}, transparent 72%), var(--surface)`,
          border: `2px solid ${gc}`,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}
      >
        <span
          className="mono"
          style={{ fontSize: 80, fontWeight: 700, color: gc, lineHeight: 1, letterSpacing: "-0.04em" }}
        >
          {g}
        </span>
      </div>

      {/* count rows */}
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 6 }}>
        <CountRow label="Climate leaders" count={summary.green_count} color="var(--good)" />
        <CountRow label="Mixed" count={summary.mixed_count} color="var(--warn)" />
        <CountRow label="High risk" count={summary.risk_count} color="var(--risk)" />
      </div>
    </div>
  );
}

function polar(angleDeg: number, r: number, cx: number, cy: number) {
  const a = (angleDeg - 90) * (Math.PI / 180);
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

function arcPath(startDeg: number, endDeg: number, r: number, cx: number, cy: number) {
  const s = polar(startDeg, r, cx, cy);
  const e = polar(endDeg, r, cx, cy);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`;
}

function SemicircleGauge({ itr }: { itr: number }) {
  const W = 280; const H = 170;
  const cx = 140; const cy = 150; const r = 110;
  const startDeg = -150; const endDeg = -30;
  const totalSpan = endDeg - startDeg;

  const segments = [
    { from: 1.0, to: 1.5, color: "var(--good)" },
    { from: 1.5, to: 2.0, color: "#5A9948" },
    { from: 2.0, to: 2.7, color: "var(--warn)" },
    { from: 2.7, to: 3.3, color: "#C2410C" },
    { from: 3.3, to: 4.0, color: "var(--risk)" },
  ];
  const min = 1.0; const max = 4.0;
  const toDeg = (v: number) => startDeg + ((v - min) / (max - min)) * totalSpan;

  const needleDeg = toDeg(Math.min(Math.max(itr, min), max));
  const needleTip = polar(needleDeg, r - 6, cx, cy);

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      {/* track */}
      <path
        d={arcPath(startDeg, endDeg, r, cx, cy)}
        fill="none" stroke="var(--line)" strokeWidth={14} strokeLinecap="round"
      />
      {/* color segments */}
      {segments.map((seg) => (
        <path
          key={seg.from}
          d={arcPath(toDeg(seg.from), toDeg(seg.to), r, cx, cy)}
          fill="none" stroke={seg.color} strokeWidth={14} strokeLinecap="butt"
        />
      ))}
      {/* Paris dashed marker */}
      {(() => {
        const pDeg = toDeg(1.5);
        const inner = polar(pDeg, r - 20, cx, cy);
        const outer = polar(pDeg, r + 8, cx, cy);
        return (
          <line
            x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y}
            stroke="var(--good)" strokeWidth={1.5} strokeDasharray="3,3"
          />
        );
      })()}
      {/* needle */}
      <line
        x1={cx} y1={cy}
        x2={needleTip.x} y2={needleTip.y}
        stroke="var(--ink)" strokeWidth={2} strokeLinecap="round"
      />
      <circle cx={cx} cy={cy} r={6} fill="var(--ink)" />
      <circle cx={cx} cy={cy} r={3} fill="var(--surface)" />
    </svg>
  );
}

function itrColor(v: number) {
  if (v <= 1.5) return "var(--good)";
  if (v <= 2.0) return "#3F7A2F";
  if (v <= 2.7) return "var(--warn)";
  if (v <= 3.3) return "#C2410C";
  return "var(--risk)";
}

function GaugeBlock({ summary }: { summary: PortfolioSummary }) {
  const itr = summary.implied_temperature_rise;
  const color = itrColor(itr);
  const tone = itr <= 1.5 ? "good" : itr <= 2.7 ? "warn" : "risk";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {/* big number */}
      <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
        <span className="mono" style={{ fontSize: 72, fontWeight: 500, color, lineHeight: 1, letterSpacing: "-0.03em" }}>
          {itr.toFixed(1)}
        </span>
        <span className="mono" style={{ fontSize: 36, color, lineHeight: 1 }}>°C</span>
      </div>

      <span className={"chip chip-" + tone} style={{ alignSelf: "flex-start" }}>
        {summary.itr_label}
      </span>

      <SemicircleGauge itr={itr} />

      <p className="t-sm muted" style={{ maxWidth: 320, margin: 0 }}>
        If every company were managed like your portfolio's average, the world
        would warm by <strong style={{ color }}>{itr.toFixed(1)}°C</strong> by 2100.
        Paris target is 1.5°C.
      </p>
    </div>
  );
}

interface Props {
  summary: PortfolioSummary;
}

export default function ResultsHero({ summary }: Props) {
  return (
    <section className="card" style={{ padding: "28px 32px" }}>
      <div className="t-eyebrow" style={{ marginBottom: 16 }}>Portfolio · Climate result</div>
      <div className="rhero">
        <div style={{ borderRight: "1px solid var(--line)", paddingRight: 36 }}>
          <div className="t-xs muted" style={{ marginBottom: 10 }}>Climate grade</div>
          <GradeBlock summary={summary} />
        </div>
        <div>
          <div className="t-xs muted" style={{ marginBottom: 10 }}>Implied temperature rise</div>
          <GaugeBlock summary={summary} />
        </div>
      </div>
    </section>
  );
}
