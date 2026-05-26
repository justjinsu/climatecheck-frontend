interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  color?: "green" | "amber" | "red" | "blue" | "default";
}

const colorMap = {
  green: "text-green-600",
  amber: "text-amber-500",
  red: "text-red-500",
  blue: "text-blue-600",
  default: "text-gray-900",
};

export default function StatCard({ label, value, sub, color = "default" }: StatCardProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-3xl font-bold ${colorMap[color]}`}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}
