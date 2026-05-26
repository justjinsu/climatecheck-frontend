import { useRef, useState } from "react";
import Papa from "papaparse";
import type { AssetClass, Holding } from "../types";

interface CsvUploadProps {
  onHoldings: (holdings: Holding[]) => void;
}

interface ColumnMap {
  ticker: string;
  weight: string;
  asset_class: string;
}

// Common Bloomberg / custodian column name patterns
const TICKER_COLS = ["ticker", "symbol", "security", "bbg ticker", "bloomberg ticker", "sedol"];
const WEIGHT_COLS = ["weight", "portfolio weight", "wgt (%)", "wgt", "weight (%)", "allocation", "alloc %"];
const ASSET_COLS  = ["asset class", "asset type", "security type", "type"];

function detectColumn(headers: string[], candidates: string[]): string {
  const lower = headers.map((h) => h.toLowerCase().trim());
  return headers.find((_, i) => candidates.includes(lower[i])) ?? "";
}

function parseWeight(raw: string): number {
  const s = raw.trim().replace("%", "");
  const n = parseFloat(s);
  // If value looks like a percentage (> 1), normalise to 0-1
  return n > 1 ? n / 100 : n;
}

function guessAssetClass(raw?: string): AssetClass {
  if (!raw) return "equity";
  const v = raw.toLowerCase();
  if (v.includes("bond") || v.includes("fixed") || v.includes("debt")) return "bond";
  if (v.includes("fund") || v.includes("etf") || v.includes("mutual")) return "fund";
  if (v.includes("private") || v.includes("pe") || v.includes("infra")) return "pe";
  return "equity";
}

export default function CsvUpload({ onHoldings }: CsvUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<"idle" | "mapping" | "preview">("idle");
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<Record<string, string>[]>([]);
  const [colMap, setColMap] = useState<ColumnMap>({ ticker: "", weight: "", asset_class: "" });
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<Holding[]>([]);

  function handleFile(file: File) {
    setError("");
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (!results.data.length) { setError("CSV is empty."); return; }
        const hdrs = Object.keys(results.data[0]);
        setHeaders(hdrs);
        setRows(results.data);
        setColMap({
          ticker:     detectColumn(hdrs, TICKER_COLS),
          weight:     detectColumn(hdrs, WEIGHT_COLS),
          asset_class: detectColumn(hdrs, ASSET_COLS),
        });
        setStep("mapping");
      },
      error: (e) => setError(`Parse error: ${e.message}`),
    });
  }

  function applyMapping() {
    if (!colMap.ticker || !colMap.weight) {
      setError("Please select Ticker and Weight columns.");
      return;
    }
    const holdings: Holding[] = [];
    const bad: number[] = [];

    rows.forEach((row, i) => {
      const ticker = row[colMap.ticker]?.trim().toUpperCase();
      const weight = parseWeight(row[colMap.weight] ?? "");
      const ac = guessAssetClass(colMap.asset_class ? row[colMap.asset_class] : undefined);
      if (!ticker || isNaN(weight) || weight <= 0) { bad.push(i + 2); return; }
      holdings.push({ ticker, weight, asset_class: ac });
    });

    if (bad.length) setError(`Skipped ${bad.length} rows with invalid data (rows: ${bad.slice(0, 5).join(", ")}${bad.length > 5 ? "…" : ""})`);
    else setError("");

    setPreview(holdings);
    setStep("preview");
  }

  function confirmAndLoad() {
    onHoldings(preview);
    setStep("idle");
    setPreview([]);
  }

  return (
    <div className="space-y-3">
      {/* Drop zone */}
      {step === "idle" && (
        <div
          className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:border-green-400 transition-colors"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files[0];
            if (f) handleFile(f);
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".csv,.txt"
            className="hidden"
            onChange={(e) => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }}
          />
          <p className="text-sm text-gray-500">
            <span className="text-green-600 font-medium">Click or drag</span> a CSV file here
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Bloomberg export, custodian CSV, or any file with Ticker + Weight columns
          </p>
        </div>
      )}

      {/* Column mapping */}
      {step === "mapping" && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-4">
          <p className="text-sm font-semibold text-gray-700">
            Map columns — detected {rows.length} holdings
          </p>
          {(["ticker", "weight", "asset_class"] as const).map((key) => (
            <div key={key}>
              <label className="block text-xs font-medium text-gray-500 mb-1 capitalize">
                {key === "asset_class" ? "Asset Class (optional)" : key + " *"}
              </label>
              <select
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                value={colMap[key]}
                onChange={(e) => setColMap((m) => ({ ...m, [key]: e.target.value }))}
              >
                <option value="">— select column —</option>
                {headers.map((h) => <option key={h} value={h}>{h}</option>)}
              </select>
            </div>
          ))}
          {error && <p className="text-xs text-red-500">{error}</p>}
          <div className="flex gap-3">
            <button
              onClick={applyMapping}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold py-2 rounded-lg transition-colors"
            >
              Preview
            </button>
            <button
              onClick={() => { setStep("idle"); setError(""); }}
              className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700 border border-gray-200 rounded-lg"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Preview */}
      {step === "preview" && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-3">
          <p className="text-sm font-semibold text-gray-700">
            Preview — {preview.length} holdings
            <span className="ml-2 text-xs text-gray-400">
              (total weight: {(preview.reduce((s, h) => s + h.weight, 0) * 100).toFixed(1)}%)
            </span>
          </p>
          <div className="max-h-40 overflow-y-auto rounded border border-gray-100">
            <table className="w-full text-xs">
              <thead className="bg-gray-50 text-gray-400 uppercase">
                <tr>
                  <th className="px-3 py-1 text-left">Ticker</th>
                  <th className="px-3 py-1 text-right">Weight</th>
                  <th className="px-3 py-1 text-left">Class</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {preview.slice(0, 20).map((h) => (
                  <tr key={h.ticker} className="hover:bg-gray-50">
                    <td className="px-3 py-1 font-mono">{h.ticker}</td>
                    <td className="px-3 py-1 text-right">{(h.weight * 100).toFixed(2)}%</td>
                    <td className="px-3 py-1 text-gray-400">{h.asset_class}</td>
                  </tr>
                ))}
                {preview.length > 20 && (
                  <tr><td colSpan={3} className="px-3 py-1 text-center text-gray-400">+{preview.length - 20} more</td></tr>
                )}
              </tbody>
            </table>
          </div>
          {error && <p className="text-xs text-amber-600">{error}</p>}
          <div className="flex gap-3">
            <button
              onClick={confirmAndLoad}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold py-2 rounded-lg"
            >
              Load {preview.length} holdings
            </button>
            <button
              onClick={() => setStep("mapping")}
              className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700 border border-gray-200 rounded-lg"
            >
              Back
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
