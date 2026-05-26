import { useNavigate } from "react-router-dom";

export default function Disclaimer() {
  const navigate = useNavigate();

  return (
    <div className="page-wide" style={{ paddingTop: 48, paddingBottom: 80, maxWidth: 720, margin: "0 auto" }}>
      <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: 24 }}>
        ← Back
      </button>

      <h1 className="t-h1" style={{ marginBottom: 8 }}>Disclaimer & Methodology</h1>
      <p className="t-sm muted" style={{ marginBottom: 36 }}>Last updated: May 2026</p>

      <section style={{ marginBottom: 40 }}>
        <h2 className="t-h2" style={{ marginBottom: 12 }}>Not Investment Advice</h2>
        <p className="t-body" style={{ lineHeight: 1.7 }}>
          ClimateCheck provides educational information only. This is <strong>not investment advice</strong>.
          Emissions estimates use the PCAF (Partnership for Carbon Accounting Financials) methodology with
          sector-level proxy data — directionally accurate, not auditor-grade. Past climate performance
          does not predict future financial returns. Consult a qualified financial advisor before making
          investment decisions.
        </p>
      </section>

      <section style={{ marginBottom: 40 }}>
        <h2 className="t-h2" style={{ marginBottom: 12 }}>Data Quality</h2>
        <p className="t-body" style={{ lineHeight: 1.7 }}>
          ClimateCheck uses <strong>PCAF Data Quality Score 4</strong> (sector-average proxy data)
          because company-level emissions data (CDP, SBTi) is not publicly available at scale.
          This means:
        </p>
        <ul style={{ lineHeight: 1.8, paddingLeft: 20, marginTop: 8 }}>
          <li>All companies in the same sector receive the same carbon intensity value</li>
          <li>Company-specific initiatives (renewable energy procurement, efficiency improvements) are not reflected</li>
          <li>Results are directional indicators, not auditable disclosures</li>
        </ul>
      </section>

      <section style={{ marginBottom: 40 }}>
        <h2 className="t-h2" style={{ marginBottom: 12 }}>Methodology</h2>
        <p className="t-body" style={{ lineHeight: 1.7 }}>
          <strong>WACI</strong> (Weighted Average Carbon Intensity): Portfolio metric following TCFD/PCAF standards.
          Calculated as the weighted average of holding-level carbon intensities (tCO₂e per $1M revenue).
        </p>
        <p className="t-body" style={{ lineHeight: 1.7, marginTop: 12 }}>
          <strong>Implied Temperature Rise</strong> (ITR): Piecewise-linear calibration using MSCI Climate
          Value-at-Risk benchmarks and EU Paris-Aligned Benchmark reference points. Not a predictive
          model — it translates current portfolio emissions intensity into a warming scenario equivalent.
        </p>
        <p className="t-body" style={{ lineHeight: 1.7, marginTop: 12 }}>
          <strong>Sector carbon intensities</strong> sourced from:
          EPA GHGRP 2022, IEA World Energy Outlook 2023, and CDP Supply Chain Report 2023.
          Ticker-to-sector mapping from GICS classifications (MSCI/S&P) with Yahoo Finance fallback.
        </p>
      </section>

      <section style={{ marginBottom: 40 }}>
        <h2 className="t-h2" style={{ marginBottom: 12 }}>Privacy</h2>
        <p className="t-body" style={{ lineHeight: 1.7 }}>
          Portfolio data you enter is stored locally or in your account. We do not sell or share
          your portfolio data with third parties. See our full Privacy Policy for details.
        </p>
      </section>

      <hr style={{ border: "none", borderTop: "1px solid var(--line)", margin: "40px 0" }} />

      <p className="t-xs muted-2" style={{ textAlign: "center" }}>
        ClimateCheck by PLANiT Institute · jinsu@planit.institute
      </p>
    </div>
  );
}
