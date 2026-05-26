import type { PortfolioSummary } from "../types";

const GRADE_CONFIG = {
  A: { bg: "bg-green-100", border: "border-green-400", text: "text-green-700", label: "Excellent", desc: "Your portfolio is strongly aligned with a sustainable future." },
  B: { bg: "bg-emerald-100", border: "border-emerald-400", text: "text-emerald-700", label: "Good", desc: "Most of your investments are climate-friendly. A few tweaks could make it great." },
  C: { bg: "bg-yellow-100", border: "border-yellow-400", text: "text-yellow-700", label: "Fair", desc: "Your portfolio has a mix of climate risks and opportunities for improvement." },
  D: { bg: "bg-orange-100", border: "border-orange-400", text: "text-orange-700", label: "Needs Work", desc: "Several holdings carry significant climate risks. Consider reviewing them." },
  F: { bg: "bg-red-100", border: "border-red-400", text: "text-red-700", label: "High Risk", desc: "Your portfolio is heavily exposed to fossil fuels and high-carbon industries." },
};

interface Props {
  summary: PortfolioSummary;
}

export default function PortfolioGrade({ summary }: Props) {
  const grade = summary.portfolio_grade as keyof typeof GRADE_CONFIG;
  const cfg = GRADE_CONFIG[grade] ?? GRADE_CONFIG["C"];

  return (
    <div className={`rounded-2xl border-2 ${cfg.border} ${cfg.bg} p-6`}>
      <div className="flex items-center gap-6">
        {/* Grade circle */}
        <div className={`flex-shrink-0 w-24 h-24 rounded-full border-4 ${cfg.border} flex items-center justify-center`}>
          <span className={`text-5xl font-black ${cfg.text}`}>{grade}</span>
        </div>

        {/* Summary text */}
        <div className="flex-1">
          <div className="flex items-baseline gap-2 mb-1">
            <span className={`text-xl font-bold ${cfg.text}`}>{cfg.label}</span>
            <span className="text-gray-500 text-sm">Climate Portfolio Score</span>
          </div>
          <p className="text-gray-700 text-sm mb-3">{cfg.desc}</p>

          {/* Quick stats */}
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-1.5">
              <span className="text-lg">🌱</span>
              <span className="text-sm font-semibold text-green-700">{summary.green_count}</span>
              <span className="text-xs text-gray-500">Climate Leaders</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-lg">⚠️</span>
              <span className="text-sm font-semibold text-yellow-700">{summary.mixed_count}</span>
              <span className="text-xs text-gray-500">Mixed</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-lg">🚫</span>
              <span className="text-sm font-semibold text-red-700">{summary.risk_count}</span>
              <span className="text-xs text-gray-500">High Risk</span>
            </div>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-4">
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>Climate alignment</span>
          <span>{Math.round(summary.avg_climate_score)}/100</span>
        </div>
        <div className="w-full bg-white rounded-full h-2.5 border border-gray-200">
          <div
            className={`h-2.5 rounded-full ${
              summary.avg_climate_score >= 70 ? "bg-green-500" :
              summary.avg_climate_score >= 50 ? "bg-emerald-400" :
              summary.avg_climate_score >= 35 ? "bg-yellow-400" : "bg-red-500"
            }`}
            style={{ width: `${Math.min(100, summary.avg_climate_score)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
