import { useState } from "react";

interface MethodologyBannerProps {
  coveragePct: number;
  unknownCount: number;
  unknownWeight: number;
  dataVintage: string;
}

export default function MethodologyBanner({
  coveragePct,
  unknownCount,
  unknownWeight,
  dataVintage,
}: MethodologyBannerProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="flex gap-2 items-start">
          <span className="text-amber-500 text-base mt-0.5">⚠</span>
          <div>
            <p className="font-semibold text-amber-800">Sector-average carbon intensity — not company-level data</p>
            <p className="text-amber-700 text-xs mt-0.5">
              Carbon intensity values are GICS sector averages ({dataVintage}).
              Company-specific reported emissions require CDP data integration (Phase 3).
              Data coverage: <strong>{coveragePct}%</strong> of portfolio weight.
              {unknownCount > 0 && (
                <> · <strong>{unknownCount} ticker{unknownCount > 1 ? "s" : ""}</strong> unresolved
                  ({(unknownWeight * 100).toFixed(1)}% weight excluded from WACI).</>
              )}
            </p>
          </div>
        </div>
        <button
          onClick={() => setOpen((v) => !v)}
          className="shrink-0 text-xs text-amber-700 underline hover:text-amber-900"
        >
          {open ? "Hide" : "Methodology"}
        </button>
      </div>

      {open && (
        <div className="mt-4 pt-4 border-t border-amber-200 space-y-3 text-xs text-amber-800">
          <div>
            <p className="font-semibold mb-1">Climate Score (0–100)</p>
            <p>Weighted composite: 40% Carbon Intensity Score + 30% Fossil Fuel Score + 30% Paris Alignment Score</p>
          </div>
          <div>
            <p className="font-semibold mb-1">Carbon Intensity (tCO₂e / USD 1M revenue)</p>
            <p>Sector-average Scope 1+2 emission intensity. Sources: EPA GHGRP 2022, IEA WEO 2023, CDP Supply Chain 2023.</p>
          </div>
          <div>
            <p className="font-semibold mb-1">WACI (Weighted Average Carbon Intensity)</p>
            <p>Portfolio WACI = Σ(w_i × CI_i) / Σw_i — TCFD/PCAF standard metric. Formula is compliant; inputs are sector proxies.</p>
          </div>
          <div>
            <p className="font-semibold mb-1">Paris Alignment</p>
            <p>Sector-level classification based on IEA WEO 2023 sector decarbonisation pathways (aligned / transitioning / misaligned).</p>
          </div>
          <p className="text-amber-600 font-medium">
            For regulatory submission (SFDR, TCFD), replace sector proxies with company-reported Scope 1+2+3 data from CDP or a licensed ESG data provider.
          </p>
        </div>
      )}
    </div>
  );
}
