interface Props {
  value?: number;
  height?: number;
}

export default function Thermometer({ value = 2.3, height = 520 }: Props) {
  const min = 1.0;
  const max = 4.0;
  const pct = (v: number) => (1 - (v - min) / (max - min)) * 100;

  const bulb = 64;
  const tubeW = 56;
  const W = 220;
  const H = height;
  const tubeX = (W - tubeW) / 2;
  const tubeTop = 32;
  const tubeBottom = H - bulb - 8;
  const tubeH = tubeBottom - tubeTop;

  const heatColor = (v: number) => {
    if (v <= 1.5) return "var(--good)";
    if (v <= 2.0) return "#3F7A2F";
    if (v <= 2.7) return "var(--warn)";
    if (v <= 3.3) return "#C2410C";
    return "var(--risk)";
  };
  const color = heatColor(value);

  const fillTopY = tubeTop + ((pct(value) / 100) * tubeH);
  const fillH = tubeBottom - fillTopY;

  const ticks = [
    { v: 1.5, label: "Paris target", emphasis: true },
    { v: 2.0, label: "Paris ceiling" },
    { v: 2.5, label: "" },
    { v: 3.0, label: "Unsafe" },
    { v: 3.5, label: "" },
    { v: 4.0, label: "" },
  ];

  const readingY = tubeTop + (pct(value) / 100) * tubeH;

  return (
    <div style={{ position: "relative", width: W, height: H, margin: "0 auto" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <defs>
          <linearGradient id="ck-tube-bg" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="var(--bg-soft)" />
            <stop offset="1" stopColor="var(--surface)" />
          </linearGradient>
          <linearGradient id="ck-mercury" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={color} stopOpacity="0.85" />
            <stop offset="1" stopColor={color} stopOpacity="1" />
          </linearGradient>
          <linearGradient id="ck-mercury-soft" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor={color} stopOpacity="0.2" />
            <stop offset="0.5" stopColor={color} stopOpacity="0" />
            <stop offset="1" stopColor={color} stopOpacity="0.2" />
          </linearGradient>
        </defs>

        {/* tube background */}
        <rect
          x={tubeX} y={tubeTop} width={tubeW} height={tubeH}
          rx={tubeW / 2}
          fill="url(#ck-tube-bg)"
          stroke="var(--line)"
        />

        {/* mercury fill */}
        <rect
          x={tubeX + 4} y={fillTopY} width={tubeW - 8} height={fillH}
          rx={(tubeW - 8) / 2}
          fill="url(#ck-mercury)"
        />
        {/* glow */}
        <rect
          x={tubeX + 4} y={fillTopY} width={tubeW - 8} height={fillH}
          rx={(tubeW - 8) / 2}
          fill="url(#ck-mercury-soft)"
          className="pulse-glow"
        />

        {/* ticks + labels on right */}
        {ticks.map((t) => {
          const y = tubeTop + (pct(t.v) / 100) * tubeH;
          return (
            <g key={t.v}>
              <line
                x1={tubeX + tubeW + 6} x2={tubeX + tubeW + 18}
                y1={y} y2={y}
                stroke={t.emphasis ? "var(--good)" : "var(--line)"}
                strokeWidth={t.emphasis ? 1.5 : 1}
              />
              {t.label ? (
                <text
                  x={tubeX + tubeW + 24} y={y + 4}
                  fontSize="11"
                  fill={t.emphasis ? "var(--good-ink)" : "var(--muted)"}
                  fontWeight={t.emphasis ? 600 : 400}
                  fontFamily="var(--font-sans)"
                >
                  {t.v.toFixed(1)}°  {t.label}
                </text>
              ) : (
                <text
                  x={tubeX + tubeW + 24} y={y + 4}
                  fontSize="11"
                  fill="var(--muted-2)"
                  fontFamily="var(--font-sans)"
                >
                  {t.v.toFixed(1)}°
                </text>
              )}
            </g>
          );
        })}

        {/* minor ticks left */}
        {[1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0].map((v) => {
          const y = tubeTop + (pct(v) / 100) * tubeH;
          return (
            <line
              key={"l" + v}
              x1={tubeX - 14} x2={tubeX - 4}
              y1={y} y2={y}
              stroke="var(--line)"
            />
          );
        })}

        {/* bulb */}
        <circle
          cx={W / 2} cy={tubeBottom + bulb / 2 - 4}
          r={bulb / 2}
          fill={color}
          stroke="var(--line)"
        />
        <circle
          cx={W / 2 - 8} cy={tubeBottom + bulb / 2 - 12}
          r={8}
          fill="rgba(255,255,255,0.35)"
        />
      </svg>

      {/* "you are here" marker */}
      <div
        style={{
          position: "absolute",
          top: readingY - 26,
          left: -180,
          width: 170,
          textAlign: "right",
          paddingRight: 10,
        }}
      >
        <div className="t-eyebrow" style={{ color: "var(--muted-2)", marginBottom: 2 }}>
          Your portfolio
        </div>
        <div
          className="mono"
          style={{ fontSize: 36, fontWeight: 500, color, letterSpacing: "-0.02em", lineHeight: 1 }}
        >
          {value.toFixed(1)}°C
        </div>
        <div
          style={{
            position: "absolute",
            right: -2, top: 38,
            width: 12, height: 1,
            background: color,
          }}
        />
      </div>
    </div>
  );
}
