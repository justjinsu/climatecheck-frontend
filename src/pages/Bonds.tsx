import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchBonds } from "../services/api";
import type { GreenBond } from "../types";

const ISSUER_TYPES = ["", "sovereign", "supranational", "corporate", "financial", "development_bank"];
const USE_OPTIONS = [
  "",
  "renewable energy",
  "energy efficiency",
  "clean transport",
  "biodiversity",
  "adaptation",
  "water management",
  "carbon removal",
];

function fmtAmount(bond: GreenBond) {
  const bn = bond.amount_usd_millions / 1000;
  return `${bond.currency} ${bn >= 1 ? `${bn.toFixed(1)}B` : `${bond.amount_usd_millions}M`}`;
}

export default function Bonds() {
  const [issuerType, setIssuerType] = useState("");
  const [useOfProceeds, setUseOfProceeds] = useState("");
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const { data: bonds, isLoading, isError } = useQuery({
    queryKey: ["bonds", issuerType, useOfProceeds, verifiedOnly],
    queryFn: () =>
      fetchBonds({
        issuer_type: issuerType || undefined,
        use_of_proceeds: useOfProceeds || undefined,
        verified_only: verifiedOnly || undefined,
      }),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Green Bond Database</h1>
        <p className="mt-1 text-sm text-gray-500">
          Curated database of verified green bonds. Sources: Climate Bonds Initiative public
          database and individual issuer disclosures.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Issuer type</label>
            <select
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
              value={issuerType}
              onChange={(e) => setIssuerType(e.target.value)}
            >
              {ISSUER_TYPES.map((t) => (
                <option key={t} value={t}>{t || "All types"}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Use of proceeds</label>
            <select
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
              value={useOfProceeds}
              onChange={(e) => setUseOfProceeds(e.target.value)}
            >
              {USE_OPTIONS.map((u) => (
                <option key={u} value={u}>{u || "All uses"}</option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-2 cursor-pointer pb-1">
            <input
              type="checkbox"
              className="w-4 h-4 accent-green-500"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
            />
            <span className="text-sm text-gray-700">Verified only</span>
          </label>
        </div>
      </div>

      {isError && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
          Failed to load bond data. Make sure the API is running on port 8000.
        </div>
      )}

      {isLoading && (
        <div className="text-center py-10 text-sm text-gray-400">Loading bonds…</div>
      )}

      {bonds && (
        <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3">Issuer</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Country</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3 text-right">Coupon</th>
                <th className="px-4 py-3">Issue Date</th>
                <th className="px-4 py-3">Maturity</th>
                <th className="px-4 py-3">Use of Proceeds</th>
                <th className="px-4 py-3">Verified</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {bonds.map((b) => (
                <tr key={b.id} className="bg-white hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-800 max-w-xs">{b.issuer}</td>
                  <td className="px-4 py-3 capitalize text-gray-600">
                    {b.issuer_type.replace("_", " ")}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{b.country}</td>
                  <td className="px-4 py-3 text-right font-mono text-gray-700">{fmtAmount(b)}</td>
                  <td className="px-4 py-3 text-right text-gray-600">
                    {b.coupon_pct != null ? `${b.coupon_pct}%` : "—"}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{b.issue_date}</td>
                  <td className="px-4 py-3 text-gray-600">{b.maturity_date ?? "—"}</td>
                  <td className="px-4 py-3 max-w-xs">
                    <div className="flex flex-wrap gap-1">
                      {b.use_of_proceeds.slice(0, 3).map((u) => (
                        <span
                          key={u}
                          className="inline-block bg-green-50 text-green-700 text-xs px-1.5 py-0.5 rounded"
                        >
                          {u}
                        </span>
                      ))}
                      {b.use_of_proceeds.length > 3 && (
                        <span className="text-xs text-gray-400">+{b.use_of_proceeds.length - 3}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {b.verified ? (
                      <span className="inline-block bg-green-50 text-green-700 text-xs px-2 py-0.5 rounded-full">
                        ✓ Verified
                      </span>
                    ) : (
                      <span className="text-xs text-gray-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-4 py-2 bg-gray-50 text-xs text-gray-400 border-t border-gray-200">
            {bonds.length} bond{bonds.length !== 1 ? "s" : ""} · Source: Climate Bonds Initiative
            public database & issuer disclosures
          </div>
        </div>
      )}
    </div>
  );
}
