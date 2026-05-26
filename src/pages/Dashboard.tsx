import { useNavigate } from "react-router-dom";
import Thermometer from "../components/Thermometer";

const INVEST_GUIDE = [
  { sector: "Renewables",          note: "Wind, solar, grid-scale storage.", examples: ["NEE", "ENPH", "FSLR"] },
  { sector: "Electric vehicles",   note: "Direct replacement for combustion.", examples: ["TSLA", "RIVN"] },
  { sector: "Building efficiency", note: "Heat pumps, insulation, smart HVAC.", examples: ["JCI", "TT"] },
  { sector: "Climate tech ETFs",   note: "Diversified clean-energy exposure.", examples: ["ICLN", "QCLN"] },
];

const AVOID_GUIDE = [
  { sector: "Oil & gas majors",   note: "Core business depends on burning carbon.", examples: ["XOM", "CVX", "COP"] },
  { sector: "Thermal coal",       note: "Highest-carbon power source.", examples: ["BTU", "ARCH"] },
  { sector: "Tar sands & frac",   note: "Especially high lifecycle emissions.", examples: ["OXY", "CNQ"] },
  { sector: "Airlines",           note: "Few good decarbonization paths today.", examples: ["DAL", "UAL"] },
];

const HOW_IT_WORKS = [
  { n: "01", title: "Add your tickers", body: "Type in any stock. Weights adjust automatically. Takes 30 seconds." },
  { n: "02", title: "We run the PCAF numbers", body: "Each holding gets a financed-emissions score using published sector intensities." },
  { n: "03", title: "See your temperature", body: "Your portfolio's Implied Temperature Rise — and exactly which holdings are the problem." },
];

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <div style={{ overflowX: "hidden" }}>

      {/* ── Hero ───────────────────────────────────────────────────────── */}
      <section className="page-wide">
        <div className="hero-grid">
          {/* Copy */}
          <div>
            <div className="t-eyebrow" style={{ marginBottom: 20 }}>Climate portfolio screening</div>
            <h1 className="t-h1" style={{ margin: "0 0 4px" }}>
              Your money has
            </h1>
            <h1 className="t-h1" style={{ margin: "0 0 24px" }}>
              a{" "}
              <span
                style={{
                  color: "var(--warn)",
                  fontStyle: "italic",
                  fontFamily: "var(--font-serif)",
                }}
              >
                temperature.
              </span>
            </h1>
            <p className="t-body muted" style={{ maxWidth: 480, marginBottom: 36 }}>
              Every dollar invested in a company finances a slice of its emissions.
              Find out if your portfolio is Paris-aligned — or quietly funding the problem.
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <button className="btn" onClick={() => navigate("/screen")} style={{ padding: "13px 24px", fontSize: 15 }}>
                Check my portfolio →
              </button>
              <span className="t-xs muted-2">Free · No sign-up · Based on public data</span>
            </div>
          </div>

          {/* Thermometer */}
          <div
            className="hero-therm"
            style={{ display: "flex", justifyContent: "center", alignItems: "center", paddingLeft: 80 }}
          >
            <Thermometer value={2.3} height={460} />
          </div>
        </div>
      </section>

      {/* ── Invest / Avoid Guide ─────────────────────────────────────────── */}
      <section style={{ background: "var(--surface)", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)", marginTop: 24 }}>
        <div className="page-wide" style={{ paddingTop: 48, paddingBottom: 48 }}>
          <div className="t-eyebrow" style={{ marginBottom: 12, textAlign: "center" }}>Where your money goes</div>
          <h2 className="t-h2" style={{ textAlign: "center", marginBottom: 32 }}>What to invest in. What to avoid.</h2>

          <div className="guide-grid">
            {/* Invest */}
            <div style={{ padding: "0 28px 0 0" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
                <span
                  style={{
                    width: 28, height: 28, borderRadius: 8,
                    background: "var(--good-soft)", color: "var(--good)",
                    display: "inline-flex", alignItems: "center", justifyContent: "center",
                    fontSize: 14, fontWeight: 700,
                  }}
                >
                  ↑
                </span>
                <span className="t-h3" style={{ color: "var(--good-ink)" }}>Invest in</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
                {INVEST_GUIDE.map((item, i) => (
                  <div
                    key={item.sector}
                    style={{
                      padding: "14px 0",
                      borderBottom: i < INVEST_GUIDE.length - 1 ? "1px solid var(--line-2)" : "none",
                      display: "grid", gridTemplateColumns: "1fr auto", gap: 16, alignItems: "center",
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 500, fontSize: 14, marginBottom: 2 }}>{item.sector}</div>
                      <div className="t-xs muted">{item.note}</div>
                    </div>
                    <div style={{ display: "flex", gap: 4 }}>
                      {item.examples.map((t) => (
                        <span key={t} className="chip chip-good mono" style={{ fontSize: 10.5 }}>{t}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Avoid */}
            <div style={{ padding: "0 0 0 28px", borderLeft: "1px solid var(--line)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
                <span
                  style={{
                    width: 28, height: 28, borderRadius: 8,
                    background: "var(--risk-soft)", color: "var(--risk)",
                    display: "inline-flex", alignItems: "center", justifyContent: "center",
                    fontSize: 14, fontWeight: 700,
                  }}
                >
                  ↓
                </span>
                <span className="t-h3" style={{ color: "var(--risk-ink)" }}>Avoid</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
                {AVOID_GUIDE.map((item, i) => (
                  <div
                    key={item.sector}
                    style={{
                      padding: "14px 0",
                      borderBottom: i < AVOID_GUIDE.length - 1 ? "1px solid var(--line-2)" : "none",
                      display: "grid", gridTemplateColumns: "1fr auto", gap: 16, alignItems: "center",
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 500, fontSize: 14, marginBottom: 2 }}>{item.sector}</div>
                      <div className="t-xs muted">{item.note}</div>
                    </div>
                    <div style={{ display: "flex", gap: 4 }}>
                      {item.examples.map((t) => (
                        <span key={t} className="chip chip-risk mono" style={{ fontSize: 10.5 }}>{t}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── How it works ────────────────────────────────────────────────── */}
      <section className="page-wide" style={{ paddingTop: 64, paddingBottom: 24 }}>
        <div className="t-eyebrow" style={{ marginBottom: 12 }}>How it works</div>
        <h2 className="t-h2" style={{ marginBottom: 36 }}>Three steps to your climate report.</h2>
        <div className="steps-grid">
          {HOW_IT_WORKS.map((s) => (
            <div key={s.n} style={{ paddingTop: 16, borderTop: "1px solid var(--ink)" }}>
              <div className="mono t-eyebrow" style={{ color: "var(--ink)", marginBottom: 10 }}>
                {s.n}
              </div>
              <div className="t-h3" style={{ marginBottom: 6 }}>{s.title}</div>
              <div className="t-sm muted">{s.body}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA dark band ───────────────────────────────────────────────── */}
      <section
        style={{
          background: "var(--ink)", color: "var(--bg)",
          marginTop: 72, padding: "56px 0",
        }}
      >
        <div className="page-wide" style={{ textAlign: "center" }}>
          <div className="t-eyebrow" style={{ color: "var(--muted-2)", marginBottom: 12 }}>Get started — it's free</div>
          <h2 className="t-h2" style={{ color: "var(--bg)", marginBottom: 12 }}>
            Is your portfolio helping or hurting?
          </h2>
          <p className="t-body" style={{ color: "var(--muted)", marginBottom: 32, maxWidth: 480, margin: "0 auto 32px" }}>
            Enter any mix of tickers and get your Implied Temperature Rise in under a minute.
          </p>
          <button
            className="btn"
            onClick={() => navigate("/screen")}
            style={{
              background: "var(--bg)", color: "var(--ink)",
              border: "1px solid var(--bg)",
              padding: "13px 28px", fontSize: 15,
            }}
          >
            Check my portfolio →
          </button>
        </div>
      </section>

    </div>
  );
}
