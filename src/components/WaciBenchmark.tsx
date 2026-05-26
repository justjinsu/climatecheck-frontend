import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  ReferenceLine, Cell, LabelList,
} from "recharts";
import type { BenchmarkRef } from "../types";

interface WaciBenchmarkProps {
  portfolioWaci: number;
  benchmarks: BenchmarkRef[];
}

export default function WaciBenchmark({ portfolioWaci, benchmarks }: WaciBenchmarkProps) {
  const data = [
    { name: "Your Portfolio", waci: portfolioWaci, isPortfolio: true },
    ...benchmarks.map((b) => ({ name: b.label, waci: b.waci_tco2e_per_usd_million, isPortfolio: false })),
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
      <h3 className="text-sm font-semibold text-gray-700 mb-1">WACI vs Benchmarks</h3>
      <p className="text-xs text-gray-400 mb-4">
        Weighted Average Carbon Intensity — tCO₂e per USD 1M revenue (TCFD/PCAF standard)
      </p>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data} layout="vertical" margin={{ left: 8, right: 48 }}>
          <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => v.toLocaleString()} />
          <YAxis type="category" dataKey="name" width={150} tick={{ fontSize: 11 }} />
          <Tooltip
            formatter={(v: number) => [`${v.toLocaleString()} tCO₂e/$M`, "WACI"]}
            contentStyle={{ fontSize: 12 }}
          />
          <Bar dataKey="waci" radius={[0, 4, 4, 0]}>
            <LabelList
              dataKey="waci"
              position="right"
              style={{ fontSize: 11, fill: "#6b7280" }}
              formatter={(v: number) => v.toLocaleString()}
            />
            {data.map((entry) => (
              <Cell
                key={entry.name}
                fill={
                  entry.isPortfolio
                    ? entry.waci > 300 ? "#ef4444" : entry.waci > 150 ? "#f59e0b" : "#22c55e"
                    : "#94a3b8"
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
