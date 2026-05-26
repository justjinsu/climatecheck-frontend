/**
 * Semicircular temperature gauge — Bloomberg Terminal aesthetic.
 * Range: 1.0°C (far left) to 4.0°C (far right).
 * Needle points to the portfolio's Implied Temperature Rise (ITR).
 */

const CX = 160;
const CY = 155;
const R_OUTER = 130;
const R_INNER = 95;
const R_NEEDLE = 118;
const R_TICK_OUTER = R_OUTER + 6;
const R_TICK_INNER = R_OUTER - 4;

// Temperature → angle in math coords (π = left, 0 = right)
function tempToAngle(t: number): number {
  const MIN_T = 1.0;
  const MAX_T = 4.0;
  const clamped = Math.max(MIN_T, Math.min(MAX_T, t));
  return Math.PI * (MAX_T - clamped) / (MAX_T - MIN_T);
}

function polarToXY(angle: number, r: number): [number, number] {
  return [CX + r * Math.cos(angle), CY - r * Math.sin(angle)];
}

function arcPath(startT: number, endT: number): string {
  const a1 = tempToAngle(startT);
  const a2 = tempToAngle(endT);
  const [x1, y1] = polarToXY(a1, R_OUTER);
  const [x2, y2] = polarToXY(a2, R_OUTER);
  const [ix1, iy1] = polarToXY(a1, R_INNER);
  const [ix2, iy2] = polarToXY(a2, R_INNER);
  // arc outer, then reverse inner for donut segment
  return [
    `M ${x1} ${y1}`,
    `A ${R_OUTER} ${R_OUTER} 0 0 0 ${x2} ${y2}`,
    `L ${ix2} ${iy2}`,
    `A ${R_INNER} ${R_INNER} 0 0 1 ${ix1} ${iy1}`,
    "Z",
  ].join(" ");
}

const SEGMENTS = [
  { from: 1.0, to: 1.5, color: "#059669" },  // green
  { from: 1.5, to: 2.0, color: "#10b981" },  // light green
  { from: 2.0, to: 2.5, color: "#f59e0b" },  // amber
  { from: 2.5, to: 3.0, color: "#f97316" },  // orange
  { from: 3.0, to: 4.0, color: "#ef4444" },  // red
];

const TICKS = [1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0];

interface Props {
  itr: number;
  itrLabel: string;
}

export default function TemperatureGauge({ itr, itrLabel }: Props) {
  const needleAngle = tempToAngle(itr);
  const [nx, ny] = polarToXY(needleAngle, R_NEEDLE);

  const itrColor =
    itr <= 1.5 ? "#059669" :
    itr <= 2.0 ? "#10b981" :
    itr <= 2.5 ? "#f59e0b" :
    itr <= 3.0 ? "#f97316" : "#ef4444";

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 320 175" width="100%" style={{ maxWidth: 340 }}>
        {/* Background arc (dark track) */}
        <path
          d={arcPath(1.0, 4.0)}
          fill="#1f2937"
          opacity={0.6}
        />

        {/* Colored segments */}
        {SEGMENTS.map((seg) => (
          <path
            key={seg.from}
            d={arcPath(seg.from, seg.to)}
            fill={seg.color}
            opacity={itr >= seg.from ? 1 : 0.18}
          />
        ))}

        {/* Tick marks */}
        {TICKS.map((t) => {
          const a = tempToAngle(t);
          const [ox, oy] = polarToXY(a, R_TICK_OUTER);
          const [ix, iy] = polarToXY(a, R_TICK_INNER);
          const [lx, ly] = polarToXY(a, R_OUTER + 18);
          return (
            <g key={t}>
              <line x1={ox} y1={oy} x2={ix} y2={iy} stroke="#9ca3af" strokeWidth={1.5} />
              <text
                x={lx} y={ly}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={9}
                fill="#9ca3af"
                fontFamily="monospace"
              >
                {t.toFixed(1)}
              </text>
            </g>
          );
        })}

        {/* Needle */}
        <line
          x1={CX} y1={CY}
          x2={nx} y2={ny}
          stroke={itrColor}
          strokeWidth={3}
          strokeLinecap="round"
        />
        {/* Needle pivot */}
        <circle cx={CX} cy={CY} r={7} fill={itrColor} />
        <circle cx={CX} cy={CY} r={3} fill="#111827" />

        {/* Central temperature readout */}
        <text
          x={CX} y={CY + 28}
          textAnchor="middle"
          fontSize={32}
          fontWeight="bold"
          fontFamily="monospace"
          fill={itrColor}
        >
          {itr.toFixed(1)}°C
        </text>
        <text
          x={CX} y={CY + 48}
          textAnchor="middle"
          fontSize={9}
          fill="#6b7280"
          fontFamily="monospace"
        >
          IMPLIED TEMPERATURE RISE
        </text>

        {/* Axis labels */}
        <text x={14} y={CY + 4} fontSize={9} fill="#6b7280" fontFamily="monospace">1.0°C</text>
        <text x={306} y={CY + 4} textAnchor="end" fontSize={9} fill="#6b7280" fontFamily="monospace">4.0°C</text>

        {/* Paris line marker */}
        {(() => {
          const a = tempToAngle(1.5);
          const [px1, py1] = polarToXY(a, R_OUTER + 2);
          const [px2, py2] = polarToXY(a, R_INNER - 2);
          return (
            <g>
              <line x1={px1} y1={py1} x2={px2} y2={py2} stroke="#34d399" strokeWidth={2} strokeDasharray="3 2" />
            </g>
          );
        })()}
      </svg>

      {/* Label below gauge */}
      <div
        className="mt-1 px-3 py-1 rounded-full text-xs font-bold font-mono"
        style={{ backgroundColor: itrColor + "22", color: itrColor, border: `1px solid ${itrColor}55` }}
      >
        {itrLabel}
      </div>
      <p className="text-xs text-gray-500 mt-1 text-center font-mono">
        PCAF Methodology · Sector-proxy data (Score 4/5)
      </p>
    </div>
  );
}
