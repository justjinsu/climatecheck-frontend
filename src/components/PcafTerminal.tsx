import type { PortfolioSummary } from "../types";

interface Props {
  summary: PortfolioSummary;
  portfolioValueUsd?: number | null;
}

function DataQuality({ score }: { score: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <span className="mono" style={{ color: "var(--term-muted)", fontSize: 10.5, letterSpacing: "0.06em", textTransform: "uppercase" }}>
        Data quality
      </span>
      <div style={{ display: "flex", gap: 2 }}>
        {[1, 2, 3, 4, 5].map((i) => (
          <span
            key={i}
            style={{
              width: 14, height: 5, borderRadius: 1,
              background: i <= score ? "var(--good)" : "#2A2C30",
            }}
          />
        ))}
      </div>
      <span className="mono" style={{ color: "var(--term-ink)", fontSize: 11 }}>
        {score}/5
      </span>
    </div>
  );
}

function Metric({ label, value, unit, hint }: { label: string; value: string; unit: string; hint?: string }) {
  return (
    <div>
      <div
        className="mono"
        style={{ color: "var(--term-muted)", fontSize: 10.5, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 8 }}
      >
        {label}
      </div>
      <div style={{ lineHeight: 1 }}>
        <span className="mono tnum" style={{ fontSize: 32, fontWeight: 500, letterSpacing: "-0.025em", color: "var(--term-ink)" }}>
          {value}
        </span>
        <span className="mono" style={{ color: "var(--term-muted)", fontSize: 12, marginLeft: 6 }}>
          {unit}
        </span>
      </div>
      {hint && (
        <div className="mono" style={{ color: "var(--term-muted)", fontSize: 11, marginTop: 8, opacity: 0.75 }}>
          {hint}
        </div>
      )}
    </div>
  );
}

function ExposureBar({ fossil, paris }: { fossil: number; paris: number }) {
  const neutral = Math.max(0, 1 - fossil - paris);
  return (
    <div>
      <div
        className="mono"
        style={{ color: "var(--term-muted)", fontSize: 10.5, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 10 }}
      >
        Portfolio composition
      </div>
      <div
        style={{
          height: 12, width: "100%", background: "#1B1D21",
          borderRadius: 3, overflow: "hidden", display: "flex",
        }}
      >
        <div style={{ width: paris * 100 + "%", background: "var(--good)" }} title={`Paris-aligned ${Math.round(paris * 100)}%`} />
        <div style={{ width: neutral * 100 + "%", background: "#5A5B5F" }} title={`Neutral ${Math.round(neutral * 100)}%`} />
        <div style={{ width: fossil * 100 + "%", background: "var(--risk)" }} title={`Fossil ${Math.round(fossil * 100)}%`} />
      </div>
      <div style={{ display: "flex", gap: 16, marginTop: 10 }}>
        {[
          { dot: "var(--good)", label: "Paris-aligned", val: Math.round(paris * 100) + "%" },
          { dot: "#5A5B5F",    label: "Neutral",        val: Math.round(neutral * 100) + "%" },
          { dot: "var(--risk)", label: "Fossil",        val: Math.round(fossil * 100) + "%" },
        ].map(({ dot, label, val }) => (
          <div key={label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 7, height: 7, borderRadius: 999, background: dot }} />
            <span className="mono" style={{ color: "var(--term-muted)", fontSize: 11 }}>{label}</span>
            <span className="mono tnum" style={{ color: "var(--term-ink)", fontSize: 11 }}>{val}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function IconCar() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M5 13l1.5-4.5A2 2 0 018.4 7h7.2a2 2 0 011.9 1.5L19 13M5 13h14M5 13v4m14-4v4M7.5 16h.01M16.5 16h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
function IconPlane() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M3 14l7-2 5 6h2l-2-7 6-3-1-2-7 2-4-6H7l2 7-6 2 1 3z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/>
    </svg>
  );
}
function IconTree() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M12 3l5 7h-3l4 6H8l4-6H9l3-7z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/>
      <path d="M12 16v5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
    </svg>
  );
}

export default function PcafTerminal({ summary, portfolioValueUsd }: Props) {
  const { waci, financed_emissions_absolute_tco2e, equivalences,
    fossil_fuel_weight, paris_aligned_weight, pcaf_data_quality_score } = summary;

  const pv = portfolioValueUsd ?? null;

  return (
    <section
      style={{
        background: "var(--term-bg)",
        color: "var(--term-ink)",
        borderRadius: "var(--r-lg)",
        overflow: "hidden",
        border: "1px solid #1A1B1F",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "14px 22px",
          display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ display: "flex", gap: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: 999, background: "#3D3F44" }} />
            <span style={{ width: 8, height: 8, borderRadius: 999, background: "#3D3F44" }} />
            <span style={{ width: 8, height: 8, borderRadius: 999, background: "var(--good)" }} />
          </span>
          <span className="mono" style={{ color: "var(--term-muted)", fontSize: 11.5, letterSpacing: "0.04em" }}>
            PCAF · climate finance terminal
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <DataQuality score={pcaf_data_quality_score} />
          <span className="mono" style={{ color: "var(--term-muted)", fontSize: 11 }}>Q2 · 2026</span>
        </div>
      </div>

      {/* Body grid */}
      <div className="term-grid">
        {/* Left: financed emissions */}
        <div style={{ padding: "26px 28px", borderRight: "1px solid var(--term-line)" }}>
          <div className="t-eyebrow" style={{ color: "var(--term-muted)", marginBottom: 18 }}>
            Financed emissions
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22, marginBottom: 28 }}>
            <Metric
              label="Carbon intensity (WACI)"
              value={waci.toLocaleString()}
              unit="tCO₂e / $1M"
              hint="Weighted average across holdings"
            />
            {financed_emissions_absolute_tco2e != null ? (
              <Metric
                label="Your share, total"
                value={financed_emissions_absolute_tco2e.toFixed(1)}
                unit="tCO₂e / year"
                hint={pv ? `Based on $${pv.toLocaleString()} value` : ""}
              />
            ) : (
              <div>
                <div className="mono" style={{ color: "var(--term-muted)", fontSize: 10.5, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 8 }}>
                  Total emissions
                </div>
                <div className="mono" style={{ color: "var(--term-muted)", fontSize: 13, fontStyle: "italic" }}>
                  Enter portfolio value
                </div>
              </div>
            )}
          </div>
          <ExposureBar fossil={fossil_fuel_weight} paris={paris_aligned_weight} />
        </div>

        {/* Right: real-world equivalences */}
        <div style={{ padding: "26px 28px" }}>
          <div className="t-eyebrow" style={{ color: "var(--term-muted)", marginBottom: 18 }}>
            In real-world terms
          </div>
          {equivalences ? (
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 16 }}>
              {[
                { icon: <IconCar />, value: equivalences.cars_driven_year.toFixed(1), unit: "cars", text: "driven for a year" },
                { icon: <IconPlane />, value: equivalences.transatlantic_flights.toFixed(1), unit: "flights", text: "transatlantic, one-way" },
                { icon: <IconTree />, value: equivalences.trees_needed_to_offset.toLocaleString(), unit: "trees", text: "needed to offset, planted today" },
              ].map(({ icon, value, unit, text }) => (
                <li key={unit} style={{ display: "grid", gridTemplateColumns: "32px 1fr", gap: 14, alignItems: "center" }}>
                  <span
                    style={{
                      width: 32, height: 32, borderRadius: 8,
                      background: "#1A1C20",
                      color: "var(--term-ink)",
                      display: "inline-flex", alignItems: "center", justifyContent: "center",
                    }}
                  >
                    {icon}
                  </span>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                    <span className="mono tnum" style={{ fontSize: 22, fontWeight: 500, color: "var(--term-ink)", letterSpacing: "-0.015em" }}>
                      {value}
                    </span>
                    <span className="mono" style={{ color: "var(--term-muted)", fontSize: 12.5 }}>
                      {unit} {text}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mono" style={{ color: "var(--term-muted)", fontSize: 13, fontStyle: "italic" }}>
              Enter portfolio value to unlock real-world equivalences.
            </p>
          )}
        </div>
      </div>

      {/* Footer */}
      <div
        style={{
          padding: "12px 22px",
          borderTop: "1px solid var(--term-line)",
          display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16,
        }}
      >
        <span className="mono" style={{ color: "var(--term-muted)", fontSize: 11, opacity: 0.75 }}>
          Based on sector averages — good enough for a first look.
        </span>
        <span className="mono" style={{ color: "var(--term-muted)", fontSize: 11 }}>
          PCAF (2022) · WACI: TCFD standard · Not investment advice
        </span>
      </div>
    </section>
  );
}
