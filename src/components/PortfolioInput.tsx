import { useState } from "react";
import type { Holding, ScreeningCriteria, AssetClass } from "../types";
import CsvUpload from "./CsvUpload";

interface PortfolioInputProps {
  onSubmit: (holdings: Holding[], criteria: ScreeningCriteria) => void;
  loading: boolean;
  initialHoldings?: Holding[];
}

const DEFAULT_PORTFOLIO: Holding[] = [
  { ticker: "AAPL", weight: 0.15, asset_class: "equity" },
  { ticker: "MSFT", weight: 0.15, asset_class: "equity" },
  { ticker: "XOM",  weight: 0.10, asset_class: "equity" },
  { ticker: "TSLA", weight: 0.10, asset_class: "equity" },
  { ticker: "NEE",  weight: 0.10, asset_class: "equity" },
  { ticker: "JPM",  weight: 0.10, asset_class: "equity" },
  { ticker: "CVX",  weight: 0.10, asset_class: "equity" },
  { ticker: "NVDA", weight: 0.10, asset_class: "equity" },
  { ticker: "ENPH", weight: 0.05, asset_class: "equity" },
  { ticker: "BHP",  weight: 0.05, asset_class: "equity" },
];

const DEFAULT_CRITERIA: ScreeningCriteria = {
  exclude_fossil_fuels: false,
  min_climate_score: null,
  max_carbon_intensity: null,
  require_paris_aligned: false,
};

type Tab = "manual" | "csv";

export default function PortfolioInput({ onSubmit, loading, initialHoldings }: PortfolioInputProps) {
  const startHoldings = initialHoldings && initialHoldings.length > 0 ? initialHoldings : DEFAULT_PORTFOLIO;
  const [tab, setTab] = useState<Tab>("manual");
  const [holdings, setHoldings] = useState<Holding[]>(startHoldings);
  const [criteria, setCriteria] = useState<ScreeningCriteria>(DEFAULT_CRITERIA);
  const [rawText, setRawText] = useState(
    startHoldings.map((h) => `${h.ticker},${(h.weight * 100).toFixed(0)}%,${h.asset_class}`).join("\n")
  );
  const [parseError, setParseError] = useState("");

  const totalWeight = holdings.reduce((s, h) => s + h.weight, 0);
  const weightOk = Math.abs(totalWeight - 1.0) < 0.005;

  function parseRawText(text: string) {
    try {
      const lines = text.trim().split("\n").filter(Boolean);
      const parsed: Holding[] = lines.map((line, idx) => {
        const [rawTicker, rawWeight, rawClass = "equity"] = line.split(",").map((s) => s.trim());
        const ticker = rawTicker?.toUpperCase();
        const weightStr = rawWeight?.replace("%", "");
        let weight = parseFloat(weightStr);
        if (isNaN(weight) || weight <= 0) throw new Error(`Row ${idx + 1}: invalid weight "${rawWeight}"`);
        if (weight > 1) weight = weight / 100; // accept "15" or "15%" as 0.15
        return { ticker, weight, asset_class: (rawClass as AssetClass) || "equity" };
      });
      setHoldings(parsed);
      setParseError("");
    } catch (e: unknown) {
      setParseError((e as Error).message);
    }
  }

  function handleCsvHoldings(loaded: Holding[]) {
    setHoldings(loaded);
    setRawText(loaded.map((h) => `${h.ticker},${(h.weight * 100).toFixed(2)}%,${h.asset_class}`).join("\n"));
    setTab("manual");
  }

  const canSubmit = !loading && !parseError && holdings.length > 0 && weightOk;

  return (
    <div className="space-y-5">
      {/* Tab switcher */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-xl">
        {(["manual", "csv"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-1.5 text-sm font-medium rounded-lg transition-colors ${
              tab === t ? "bg-white shadow text-gray-900" : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {t === "manual" ? "Manual / Paste" : "Upload CSV"}
          </button>
        ))}
      </div>

      {/* Manual input */}
      {tab === "manual" && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <p className="text-xs text-gray-500 mb-2">
            One per line: <code className="bg-gray-100 px-1 rounded">TICKER, weight, asset_class</code>
            {" "}— weight as % (15%) or decimal (0.15)
          </p>
          <textarea
            className="w-full font-mono text-sm border border-gray-300 rounded-lg p-3 h-52 resize-y focus:outline-none focus:ring-2 focus:ring-green-400"
            value={rawText}
            onChange={(e) => { setRawText(e.target.value); parseRawText(e.target.value); }}
            spellCheck={false}
          />
          {parseError && <p className="text-xs text-red-500 mt-1">{parseError}</p>}
          <div className="flex justify-between items-center mt-1">
            <p className="text-xs text-gray-400">{holdings.length} holdings</p>
            <p className={`text-xs font-medium ${weightOk ? "text-green-600" : "text-amber-600"}`}>
              Total: {(totalWeight * 100).toFixed(1)}%
              {!weightOk && " — weights must sum to 100%"}
            </p>
          </div>
        </div>
      )}

      {/* CSV upload */}
      {tab === "csv" && (
        <CsvUpload onHoldings={handleCsvHoldings} />
      )}

      {/* Screening criteria */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
        <h2 className="text-sm font-semibold text-gray-800 mb-4">Screening Criteria</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" className="w-4 h-4 accent-green-500"
              checked={criteria.exclude_fossil_fuels}
              onChange={(e) => setCriteria((c) => ({ ...c, exclude_fossil_fuels: e.target.checked }))} />
            <span className="text-sm text-gray-700">Exclude fossil fuel companies</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" className="w-4 h-4 accent-green-500"
              checked={criteria.require_paris_aligned}
              onChange={(e) => setCriteria((c) => ({ ...c, require_paris_aligned: e.target.checked }))} />
            <span className="text-sm text-gray-700">Require Paris-aligned only</span>
          </label>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Min climate score (0–100)</label>
            <input type="number" min={0} max={100} placeholder="e.g. 50"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
              value={criteria.min_climate_score ?? ""}
              onChange={(e) => setCriteria((c) => ({ ...c, min_climate_score: e.target.value ? +e.target.value : null }))} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Max carbon intensity (tCO₂e/$1M)</label>
            <input type="number" min={0} placeholder="e.g. 500"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
              value={criteria.max_carbon_intensity ?? ""}
              onChange={(e) => setCriteria((c) => ({ ...c, max_carbon_intensity: e.target.value ? +e.target.value : null }))} />
          </div>
        </div>
      </div>

      <button
        onClick={() => onSubmit(holdings, criteria)}
        disabled={!canSubmit}
        className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-colors text-sm"
      >
        {loading ? "Screening portfolio…" : "Run Climate Screen"}
      </button>
    </div>
  );
}
