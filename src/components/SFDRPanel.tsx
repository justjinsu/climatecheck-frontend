import type { PortfolioSummary } from "../types";

interface SFDRPanelProps {
  summary: PortfolioSummary;
}

const PAI_ROWS = [
  {
    id: "#1",
    label: "GHG intensity of investee companies",
    unit: "tCO₂e / USD 1M revenue",
    key: "sfdr_pai_1_ghg_intensity" as const,
    note: "Scope 1+2, sector-average proxy",
  },
  {
    id: "#4",
    label: "Exposure to fossil fuel sector",
    unit: "% portfolio weight",
    key: "sfdr_pai_4_fossil_fuel_pct" as const,
    note: "Based on GICS Energy sector + fossil fuel industries",
  },
  {
    id: "#7",
    label: "Non-renewable energy consumption",
    unit: "% portfolio weight",
    key: "sfdr_pai_7_non_renewable_pct" as const,
    note: "Energy sector + non-renewable Utilities",
  },
];

export default function SFDRPanel({ summary }: SFDRPanelProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-700">SFDR Principal Adverse Impacts</h3>
          <p className="text-xs text-gray-400 mt-0.5">Article 7 / RTS Annex I indicators (preliminary)</p>
        </div>
        <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full">
          Sector-proxy — not for regulatory submission
        </span>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-100 text-xs font-semibold text-gray-400 uppercase">
            <th className="pb-2 text-left">PAI</th>
            <th className="pb-2 text-left">Indicator</th>
            <th className="pb-2 text-right">Value</th>
            <th className="pb-2 text-left pl-3">Unit</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {PAI_ROWS.map((row) => (
            <tr key={row.id} className="hover:bg-gray-50">
              <td className="py-2.5 font-mono text-xs text-gray-500 pr-3">{row.id}</td>
              <td className="py-2.5 text-gray-700">
                {row.label}
                <p className="text-xs text-gray-400">{row.note}</p>
              </td>
              <td className="py-2.5 text-right font-semibold text-gray-900">
                {summary[row.key].toLocaleString("en-US", { maximumFractionDigits: 1 })}
              </td>
              <td className="py-2.5 pl-3 text-xs text-gray-400">{row.unit}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
