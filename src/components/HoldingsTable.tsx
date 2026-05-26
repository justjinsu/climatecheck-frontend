import type { HoldingResult } from "../types";
import ScoreBadge from "./ScoreBadge";
import AlignmentBadge from "./AlignmentBadge";

interface HoldingsTableProps {
  holdings: HoldingResult[];
}

function fmt(n: number | null, decimals = 0): string {
  if (n === null || n === undefined) return "—";
  return n.toLocaleString("en-US", { maximumFractionDigits: decimals });
}

function fmtMarketCap(n: number | null): string {
  if (!n) return "—";
  if (n >= 1e12) return `$${(n / 1e12).toFixed(1)}T`;
  if (n >= 1e9) return `$${(n / 1e9).toFixed(1)}B`;
  return `$${(n / 1e6).toFixed(0)}M`;
}

export default function HoldingsTable({ holdings }: HoldingsTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
      <table className="w-full text-sm text-left">
        <thead className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
          <tr>
            <th className="px-4 py-3">Ticker</th>
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Sector</th>
            <th className="px-4 py-3 text-right">Weight</th>
            <th className="px-4 py-3 text-right">Climate Score</th>
            <th className="px-4 py-3 text-right">Carbon Intensity</th>
            <th className="px-4 py-3">Paris Alignment</th>
            <th className="px-4 py-3">Market Cap</th>
            <th className="px-4 py-3">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {holdings.map((h) => (
            <tr
              key={h.ticker}
              className={`bg-white hover:bg-gray-50 transition-colors ${
                h.excluded ? "opacity-50" : ""
              }`}
            >
              <td className="px-4 py-3 font-mono font-semibold text-navy-700">
                {h.ticker}
              </td>
              <td className="px-4 py-3 max-w-xs truncate text-gray-800">{h.name}</td>
              <td className="px-4 py-3 text-gray-600">{h.sector}</td>
              <td className="px-4 py-3 text-right text-gray-700">
                {(h.weight * 100).toFixed(1)}%
              </td>
              <td className="px-4 py-3 text-right">
                <ScoreBadge score={h.climate_score} />
              </td>
              <td className="px-4 py-3 text-right text-gray-700">
                {fmt(h.carbon_intensity)} tCO₂e/$M
              </td>
              <td className="px-4 py-3">
                <AlignmentBadge alignment={h.paris_alignment} />
              </td>
              <td className="px-4 py-3 text-gray-600">{fmtMarketCap(h.market_cap)}</td>
              <td className="px-4 py-3">
                {h.excluded ? (
                  <span
                    className="inline-block px-2 py-0.5 rounded text-xs bg-red-50 text-red-600 border border-red-200"
                    title={h.exclusion_reason ?? ""}
                  >
                    Excluded
                  </span>
                ) : h.exclusion_reason ? (
                  <span className="text-xs text-amber-600" title={h.exclusion_reason}>
                    Warning
                  </span>
                ) : (
                  <span className="inline-block px-2 py-0.5 rounded text-xs bg-green-50 text-green-700">
                    Pass
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
