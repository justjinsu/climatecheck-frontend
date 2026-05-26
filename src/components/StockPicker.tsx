import { useState, useEffect, useRef, useMemo } from "react";
import type { Holding, AssetClass, TickerInfo } from "../types";
import { searchTickers } from "../services/api";

export interface PickedHolding extends Holding {
  name: string;
  sector: string;
}

interface Props {
  holdings: PickedHolding[];
  setHoldings: (h: PickedHolding[]) => void;
  portfolioValue: number;
  setPortfolioValue: (v: number) => void;
  onAnalyze: () => void;
  isPending?: boolean;
}

const POPULAR = ["AAPL", "TSLA", "NEE", "ENPH", "XOM", "MSFT", "NVDA"];

function fmtUsd(n: number) {
  if (n >= 1_000_000) return "$" + (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1000) return "$" + (n / 1000).toFixed(0) + "k";
  return "$" + n;
}

function CarbonDot({ sector, size = 7 }: { sector: string; size?: number }) {
  const fossilSectors = ["Energy", "Oil & Gas"];
  const cleanSectors = ["Utilities", "Renewable Energy"];
  const color = fossilSectors.some((s) => sector?.includes(s))
    ? "var(--risk)"
    : cleanSectors.some((s) => sector?.includes(s))
    ? "var(--good)"
    : "var(--warn)";
  return (
    <span
      style={{
        width: size, height: size, borderRadius: 999,
        background: color,
        display: "inline-block", flex: "none",
      }}
    />
  );
}

export default function StockPicker({ holdings, setHoldings, portfolioValue, setPortfolioValue, onAnalyze, isPending }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<TickerInfo[]>([]);
  const [open, setOpen] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const owned = useMemo(() => new Set(holdings.map((h) => h.ticker)), [holdings]);
  const totalWeight = holdings.reduce((s, h) => s + h.weight, 0);
  const hasRisky = holdings.some((h) => h.sector?.toLowerCase().includes("energy") || h.sector?.toLowerCase().includes("oil"));

  // Debounced API search
  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await searchTickers(query);
        setResults(res.filter((r) => !owned.has(r.ticker)).slice(0, 6));
        setOpen(true);
      } catch {}
    }, 180);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [query, owned]);

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function addTicker(t: TickerInfo) {
    if (owned.has(t.ticker)) return;
    const newW = holdings.length === 0 ? 1.0 : 1 / (holdings.length + 1);
    const factor = 1 - newW;
    const next: PickedHolding[] = holdings.map((h) => ({ ...h, weight: parseFloat((h.weight * factor).toFixed(4)) }));
    next.push({ ticker: t.ticker, name: t.name, sector: t.sector, weight: parseFloat(newW.toFixed(4)), asset_class: "equity" as AssetClass });
    setHoldings(next);
    setQuery("");
    setOpen(false);
  }

  function removeTicker(ticker: string) {
    const next = holdings.filter((h) => h.ticker !== ticker);
    const total = next.reduce((s, h) => s + h.weight, 0) || 1;
    setHoldings(next.map((h) => ({ ...h, weight: parseFloat((h.weight / total).toFixed(4)) })));
  }

  function setWeight(ticker: string, pct: number) {
    const target = Math.max(0.01, Math.min(0.95, pct / 100));
    const others = holdings.filter((h) => h.ticker !== ticker);
    const otherSum = others.reduce((s, h) => s + h.weight, 0) || 1;
    const remain = 1 - target;
    setHoldings(holdings.map((h) =>
      h.ticker === ticker
        ? { ...h, weight: parseFloat(target.toFixed(4)) }
        : { ...h, weight: parseFloat(((h.weight / otherSum) * remain).toFixed(4)) }
    ));
  }

  return (
    <aside
      className="card"
      style={{ padding: 22, position: "sticky", top: 88, display: "flex", flexDirection: "column", gap: 18 }}
    >
      <header>
        <div className="t-eyebrow" style={{ marginBottom: 6 }}>Your portfolio</div>
        <div className="t-h3" style={{ margin: 0 }}>
          {holdings.length} holding{holdings.length !== 1 ? "s" : ""}
          {portfolioValue > 0 && (
            <span className="muted" style={{ fontWeight: 400 }}> · {fmtUsd(portfolioValue)}</span>
          )}
        </div>
      </header>

      {/* search */}
      <div style={{ position: "relative" }} ref={searchRef}>
        <div style={{ position: "relative" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
            style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}>
            <circle cx="11" cy="11" r="7" stroke="var(--muted)" strokeWidth="2" />
            <path d="M20 20l-3.5-3.5" stroke="var(--muted)" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            className="input"
            placeholder="Add ticker — AAPL, TSLA, XOM…"
            value={query}
            onChange={(e) => { setQuery(e.target.value); }}
            onFocus={() => results.length > 0 && setOpen(true)}
            style={{ paddingLeft: 34 }}
          />
        </div>
        {open && results.length > 0 && (
          <ul
            style={{
              position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0,
              background: "var(--surface)", border: "1px solid var(--line)",
              borderRadius: 10, boxShadow: "var(--shadow-hi)",
              listStyle: "none", padding: 4, margin: 0, zIndex: 10,
              maxHeight: 280, overflowY: "auto",
            }}
          >
            {results.map((t) => (
              <li key={t.ticker}>
                <button
                  onMouseDown={() => addTicker(t)}
                  style={{
                    width: "100%", textAlign: "left", padding: "9px 10px",
                    border: 0, background: "transparent", borderRadius: 7, cursor: "pointer",
                    display: "flex", alignItems: "center", gap: 10,
                  }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "var(--bg-soft)"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}
                >
                  <CarbonDot sector={t.sector} />
                  <span className="mono" style={{ width: 52, fontSize: 12, fontWeight: 500 }}>{t.ticker}</span>
                  <span style={{ flex: 1, fontSize: 13 }} className="muted">{t.name}</span>
                  <span className="t-xs muted-2">{t.sector}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* popular quick-add */}
      {!query && (
        <div>
          <div className="t-xs muted" style={{ marginBottom: 8 }}>Popular</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {POPULAR.map((tk) => {
              const has = owned.has(tk);
              return (
                <button
                  key={tk}
                  disabled={has}
                  onMouseDown={async () => {
                    if (has) return;
                    try {
                      const res = await searchTickers(tk);
                      const found = res.find((r) => r.ticker === tk);
                      if (found) addTicker(found);
                    } catch {}
                  }}
                  className="chip chip-line"
                  style={{
                    cursor: has ? "default" : "pointer",
                    opacity: has ? 0.4 : 1,
                    fontFamily: "var(--font-mono)",
                    border: "none",
                    background: "var(--bg-soft)",
                  }}
                >
                  + {tk}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <hr className="hr" />

      {/* holdings list */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12, maxHeight: 360, overflowY: "auto", margin: "0 -6px", padding: "0 6px" }}>
        {holdings.length === 0 && (
          <div className="t-sm muted" style={{ textAlign: "center", padding: "24px 0" }}>
            Add a few tickers to begin.
          </div>
        )}
        {holdings.map((h) => {
          const pct = Math.round(h.weight * 100);
          return (
            <div
              key={h.ticker}
              style={{ display: "grid", gridTemplateColumns: "auto 1fr auto", gap: 10, alignItems: "center" }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                <CarbonDot sector={h.sector} />
                <div style={{ minWidth: 0 }}>
                  <div className="mono" style={{ fontSize: 12.5, fontWeight: 500 }}>{h.ticker}</div>
                  <div className="t-xs muted" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 90 }}>
                    {h.name}
                  </div>
                </div>
              </div>
              <input
                type="range"
                min="1" max="95"
                value={pct}
                onChange={(e) => setWeight(h.ticker, Number(e.target.value))}
                style={{ flex: 1, accentColor: "var(--ink)" }}
                aria-label={`Weight for ${h.ticker}`}
              />
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span className="mono tnum" style={{ fontSize: 12.5, minWidth: 30, textAlign: "right" }}>{pct}%</span>
                <button
                  onClick={() => removeTicker(h.ticker)}
                  aria-label={`Remove ${h.ticker}`}
                  style={{
                    width: 22, height: 22, borderRadius: 6,
                    border: "1px solid var(--line)", background: "transparent",
                    color: "var(--muted)", cursor: "pointer",
                    display: "inline-flex", alignItems: "center", justifyContent: "center",
                    fontSize: 12, lineHeight: 1,
                  }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "var(--bg-soft)"; (e.currentTarget as HTMLButtonElement).style.color = "var(--ink)"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; (e.currentTarget as HTMLButtonElement).style.color = "var(--muted)"; }}
                >
                  ×
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* weight total indicator */}
      {holdings.length > 0 && (
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span className="t-xs muted">Total weight</span>
          <span
            className="mono tnum t-xs"
            style={{ color: Math.abs(totalWeight - 1) < 0.005 ? "var(--good)" : "var(--warn)", fontWeight: 500 }}
          >
            {Math.round(totalWeight * 100)}%
          </span>
        </div>
      )}

      {/* fossil warning */}
      {hasRisky && (
        <div
          style={{
            padding: "10px 12px",
            border: "1px solid var(--warn-soft)",
            background: "color-mix(in oklch, var(--warn-soft) 60%, transparent)",
            borderRadius: 10, display: "flex", gap: 10, alignItems: "flex-start",
          }}
        >
          <span style={{ color: "var(--warn)", fontSize: 14 }}>⚠</span>
          <div className="t-xs" style={{ color: "var(--warn-ink)" }}>
            <strong>Heads up.</strong>{" "}
            Your portfolio includes fossil-fuel exposure. Run the check to see how much.
          </div>
        </div>
      )}

      <hr className="hr" />

      {/* portfolio value */}
      <div>
        <label className="t-xs muted" style={{ display: "block", marginBottom: 6 }}>
          Portfolio value
        </label>
        <div style={{ position: "relative" }}>
          <span
            className="mono muted"
            style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 14 }}
          >
            $
          </span>
          <input
            className="input mono"
            style={{ paddingLeft: 26 }}
            type="text"
            value={portfolioValue > 0 ? portfolioValue.toLocaleString() : ""}
            placeholder="e.g. 50,000"
            onChange={(e) => {
              const n = Number(e.target.value.replace(/[^0-9]/g, "")) || 0;
              setPortfolioValue(n);
            }}
          />
        </div>
        <div className="t-xs muted" style={{ marginTop: 6 }}>
          Used to compute absolute financed emissions. Optional.
        </div>
      </div>

      <button
        className="btn"
        onClick={onAnalyze}
        disabled={holdings.length === 0 || isPending}
        style={{ width: "100%", padding: "13px 18px" }}
      >
        {isPending ? "Analyzing…" : "Run climate check"}
      </button>

      <div className="t-xs muted-2" style={{ textAlign: "center", marginTop: -4 }}>
        Educational only · Not investment advice
      </div>
    </aside>
  );
}
