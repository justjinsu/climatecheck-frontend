import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { useSearchParams, useNavigate } from "react-router-dom";
import StockPicker, { type PickedHolding } from "../components/StockPicker";
import ResultsHero from "../components/ResultsHero";
import PcafTerminal from "../components/PcafTerminal";
import HoldingCard from "../components/HoldingCard";
import SavePortfolioModal from "../components/SavePortfolioModal";
import { screenPortfolio, getPortfolio } from "../services/api";
import type { Holding, ScreeningCriteria, PortfolioScreenResponse } from "../types";

const DEFAULT_CRITERIA: ScreeningCriteria = {
  exclude_fossil_fuels: false,
  min_climate_score: null,
  max_carbon_intensity: null,
  require_paris_aligned: false,
};

const DEFAULT_HOLDINGS: PickedHolding[] = [
  { ticker: "AAPL", weight: 0.25, asset_class: "equity", name: "Apple Inc.", sector: "Information Technology" },
  { ticker: "TSLA", weight: 0.20, asset_class: "equity", name: "Tesla Inc.", sector: "Consumer Discretionary" },
  { ticker: "XOM",  weight: 0.20, asset_class: "equity", name: "Exxon Mobil Corporation", sector: "Energy" },
  { ticker: "NEE",  weight: 0.20, asset_class: "equity", name: "NextEra Energy Inc.", sector: "Utilities" },
  { ticker: "MSFT", weight: 0.15, asset_class: "equity", name: "Microsoft Corporation", sector: "Information Technology" },
];

export default function Screen() {
  const [holdings, setHoldings] = useState<PickedHolding[]>(DEFAULT_HOLDINGS);
  const [portfolioValue, setPortfolioValue] = useState(0);
  const [result, setResult] = useState<PortfolioScreenResponse | null>(null);
  const [portfolioName, setPortfolioName] = useState("My Portfolio");
  const [savedId, setSavedId] = useState<string | null>(null);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Load portfolio from URL
  useEffect(() => {
    const id = searchParams.get("portfolio");
    if (!id) return;
    getPortfolio(id).then((detail) => {
      const ph: PickedHolding[] = detail.holdings.map((h: Holding) => ({
        ...h,
        name: h.ticker,
        sector: "",
      }));
      setHoldings(ph);
      setPortfolioName(detail.name);
      setSavedId(detail.id);
      if (detail.last_results) setResult(detail.last_results as PortfolioScreenResponse);
    }).catch(() => {});
  }, [searchParams]);

  const mutation = useMutation({
    mutationFn: ({ h, pv }: { h: Holding[]; pv: number | null }) =>
      screenPortfolio(h, DEFAULT_CRITERIA, pv || undefined),
    onSuccess: (data) => {
      setResult(data);
      setSavedId(null);
    },
  });

  function handleAnalyze() {
    if (holdings.length === 0) return;
    const total = holdings.reduce((s, h) => s + h.weight, 0);
    const normalized: Holding[] = holdings.map((h) => ({
      ticker: h.ticker,
      weight: parseFloat((h.weight / total).toFixed(4)),
      asset_class: h.asset_class,
    }));
    mutation.mutate({ h: normalized, pv: portfolioValue > 0 ? portfolioValue : null });
  }

  function handleSaved(id: string, name: string) {
    setSavedId(id);
    setPortfolioName(name);
    setShowSaveModal(false);
    setSaveMsg(`Saved as "${name}"`);
    setTimeout(() => setSaveMsg(null), 4000);
  }

  const ranOnce = result !== null || mutation.isPending;

  // Sort holdings: high-risk first, then by weight
  const sortedHoldings = result
    ? [...result.holdings].sort((a, b) => {
        const ar = a.climate_label === "High Climate Risk" ? 1 : 0;
        const br = b.climate_label === "High Climate Risk" ? 1 : 0;
        if (ar !== br) return br - ar;
        return b.weight - a.weight;
      })
    : [];

  const gapToParis = result
    ? Math.max(0, result.summary.implied_temperature_rise - 1.5)
    : 0;

  return (
    <div className="page-wide" style={{ paddingTop: 28, paddingBottom: 28 }}>
      {/* Page header */}
      <div
        style={{
          display: "flex", justifyContent: "space-between", alignItems: "flex-end",
          marginBottom: 24, flexWrap: "wrap", gap: 12,
        }}
      >
        <div>
          <div className="t-eyebrow" style={{ marginBottom: 8 }}>Portfolio · Climate Check</div>
          <h1 className="t-h1" style={{ margin: 0, maxWidth: 720 }}>
            Your portfolio, on a warming planet.
          </h1>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {result && !savedId && (
            <button className="btn btn-ghost btn-sm" onClick={() => setShowSaveModal(true)}>
              Save portfolio
            </button>
          )}
          {savedId && <span className="t-xs" style={{ color: "var(--good)", padding: "7px 0" }}>{saveMsg || "Saved"}</span>}
        </div>
      </div>

      {/* Two-column grid */}
      <div className="dash-grid">
        <StockPicker
          holdings={holdings}
          setHoldings={setHoldings}
          portfolioValue={portfolioValue}
          setPortfolioValue={setPortfolioValue}
          onAnalyze={handleAnalyze}
          isPending={mutation.isPending}
        />

        <main style={{ display: "flex", flexDirection: "column", gap: 22, minWidth: 0 }}>
          {/* Loading */}
          {mutation.isPending && (
            <div className="card" style={{ padding: 48, display: "flex", flexDirection: "column", alignItems: "center", gap: 16, minHeight: 300, justifyContent: "center" }}>
              <div style={{ width: 40, height: 40, border: "3px solid var(--good)", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
              <p className="t-body muted">Computing PCAF financed emissions and temperature rise…</p>
            </div>
          )}

          {/* Error */}
          {mutation.isError && (
            <div
              className="card"
              style={{ padding: 20, borderColor: "color-mix(in oklch, var(--risk) 30%, var(--line))", background: "var(--risk-soft)" }}
            >
              <p style={{ color: "var(--risk-ink)", fontSize: 14, margin: 0 }}>
                {(mutation.error as { response?: { data?: { detail?: string } } })?.response?.data?.detail ??
                  "Connection failed. Make sure the API is running on port 8000."}
              </p>
            </div>
          )}

          {/* Empty state */}
          {!ranOnce && !mutation.isError && (
            <div
              className="card"
              style={{ padding: 48, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 16, minHeight: 420, justifyContent: "center" }}
            >
              <div
                style={{
                  width: 56, height: 56, borderRadius: 14,
                  background: "var(--bg-soft)", display: "flex", alignItems: "center",
                  justifyContent: "center", color: "var(--muted)", fontSize: 24,
                }}
              >
                ↗
              </div>
              <h3 className="t-h2" style={{ margin: 0, maxWidth: 460 }}>
                Add a few tickers, then run the check.
              </h3>
              <p className="t-body muted" style={{ maxWidth: 460, margin: 0 }}>
                We'll calculate your portfolio's implied temperature rise, financed emissions,
                and which holdings are pulling it in the right direction.
              </p>
              <button className="btn" onClick={handleAnalyze} disabled={holdings.length === 0}>
                Run with pre-loaded portfolio →
              </button>
              <span className="t-xs muted-2">Pre-loaded: AAPL, TSLA, XOM, NEE, MSFT</span>
            </div>
          )}

          {/* Results */}
          {result && !mutation.isPending && (
            <>
              <div className="rise">
                <ResultsHero summary={result.summary} />
              </div>
              <div className="rise-2">
                <PcafTerminal summary={result.summary} portfolioValueUsd={portfolioValue > 0 ? portfolioValue : null} />
              </div>

              {/* Holdings list */}
              <div className="rise-3">
                <header
                  style={{
                    display: "flex", alignItems: "baseline",
                    justifyContent: "space-between", marginBottom: 18, flexWrap: "wrap", gap: 8,
                  }}
                >
                  <div>
                    <div className="t-eyebrow" style={{ marginBottom: 6 }}>Your holdings</div>
                    <h2 className="t-h2" style={{ margin: 0 }}>What each one is doing to the climate</h2>
                  </div>
                  <div className="t-sm muted">
                    {sortedHoldings.length} positions · sorted by climate risk
                  </div>
                </header>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {sortedHoldings.map((h) => <HoldingCard key={h.ticker} holding={h} />)}
                </div>
              </div>

              {/* Next steps */}
              <div className="rise-4">
                <section
                  style={{
                    padding: "32px 36px",
                    background: "var(--bg-soft)",
                    borderRadius: "var(--r-lg)",
                    border: "1px solid var(--line)",
                  }}
                >
                  <div className="t-eyebrow" style={{ marginBottom: 10 }}>Here's what to do about it</div>
                  <h2 className="t-h2" style={{ margin: "0 0 22px", maxWidth: 600 }}>
                    Three moves to bring your portfolio closer to Paris-aligned (1.5°C).
                  </h2>
                  <div className="steps-grid">
                    {[
                      {
                        n: "01",
                        title: "Trim fossil exposure",
                        body: `Your portfolio is ${Math.round(result.summary.fossil_fuel_weight * 100)}% in fossil-fuel companies. Cutting that to 0% would shave roughly ${(gapToParis * 0.5).toFixed(1)}°C.`,
                      },
                      {
                        n: "02",
                        title: "Reallocate to a climate leader",
                        body: "Swap one risky holding for a renewables or climate-tech name. We've suggested specifics on each card above.",
                      },
                      {
                        n: "03",
                        title: "Re-run in 90 days",
                        body: "Company filings update quarterly. Saving this portfolio lets you track whether your changes are moving the needle.",
                      },
                    ].map((s) => (
                      <div key={s.n} style={{ paddingTop: 16, borderTop: "1px solid var(--ink)" }}>
                        <div className="mono t-eyebrow" style={{ color: "var(--ink)", marginBottom: 10 }}>{s.n}</div>
                        <div className="t-h3" style={{ marginBottom: 6 }}>{s.title}</div>
                        <div className="t-sm muted">{s.body}</div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </>
          )}
        </main>
      </div>

      {/* Save modal */}
      {showSaveModal && (
        <SavePortfolioModal
          holdings={holdings.map(({ ticker, weight, asset_class }) => ({ ticker, weight, asset_class }))}
          criteria={DEFAULT_CRITERIA}
          results={result}
          onClose={() => setShowSaveModal(false)}
          onSaved={handleSaved}
        />
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
