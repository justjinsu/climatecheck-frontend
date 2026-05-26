import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import type { HoldingResult } from "../types";

interface SectorChartProps {
  holdings: HoldingResult[];
}

const COLORS: Record<string, string> = {
  "Information Technology": "#22c55e",
  "Communication Services": "#4ade80",
  "Health Care": "#86efac",
  "Financials": "#a3e635",
  "Consumer Discretionary": "#facc15",
  "Consumer Staples": "#fb923c",
  "Real Estate": "#f97316",
  "Industrials": "#f59e0b",
  "Materials": "#ef4444",
  "Utilities": "#dc2626",
  "Energy": "#991b1b",
};

export default function SectorChart({ holdings }: SectorChartProps) {
  const sectorMap: Record<string, number> = {};
  for (const h of holdings) {
    sectorMap[h.sector] = (sectorMap[h.sector] ?? 0) + h.weight;
  }

  const data = Object.entries(sectorMap)
    .map(([sector, weight]) => ({ sector, weight: parseFloat((weight * 100).toFixed(1)) }))
    .sort((a, b) => b.weight - a.weight);

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">Sector Allocation</h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} layout="vertical" margin={{ left: 16, right: 16 }}>
          <XAxis type="number" unit="%" tick={{ fontSize: 11 }} />
          <YAxis
            type="category"
            dataKey="sector"
            width={140}
            tick={{ fontSize: 11 }}
          />
          <Tooltip formatter={(v: number) => [`${v}%`, "Weight"]} />
          <Bar dataKey="weight" radius={[0, 4, 4, 0]}>
            {data.map((entry) => (
              <Cell
                key={entry.sector}
                fill={COLORS[entry.sector] ?? "#94a3b8"}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
