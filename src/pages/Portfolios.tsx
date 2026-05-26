import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { PortfolioMeta } from "../types";
import { listPortfolios, deletePortfolio } from "../services/api";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit", month: "short", year: "numeric",
  });
}

export default function Portfolios() {
  const [portfolios, setPortfolios] = useState<PortfolioMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const navigate = useNavigate();

  async function load() {
    setLoading(true); setError(null);
    try { setPortfolios(await listPortfolios()); }
    catch { setError("Failed to load portfolios."); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  async function handleDelete(id: string, name: string) {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      await deletePortfolio(id);
      setPortfolios((prev) => prev.filter((p) => p.id !== id));
    } catch { setError("Failed to delete portfolio."); }
    finally { setDeleting(null); }
  }

  return (
    <div className="page-wide" style={{ paddingTop: 36, paddingBottom: 36 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 28 }}>
        <div>
          <div className="t-eyebrow" style={{ marginBottom: 8 }}>Saved portfolios</div>
          <h1 className="t-h1" style={{ margin: 0 }}>Track your climate progress.</h1>
        </div>
        <button className="btn btn-sm" onClick={() => navigate("/screen")}>
          + New portfolio
        </button>
      </div>

      {loading && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "80px 0" }}>
          <div style={{ width: 32, height: 32, border: "3px solid var(--good)", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
        </div>
      )}

      {error && (
        <div className="card" style={{ padding: 16, borderColor: "color-mix(in oklch, var(--risk) 30%, var(--line))", background: "var(--risk-soft)" }}>
          <p style={{ color: "var(--risk-ink)", fontSize: 14, margin: 0 }}>{error}</p>
        </div>
      )}

      {!loading && !error && portfolios.length === 0 && (
        <div className="card" style={{ padding: 48, textAlign: "center" }}>
          <div className="t-eyebrow" style={{ marginBottom: 12 }}>Nothing saved yet</div>
          <h3 className="t-h2" style={{ marginBottom: 8 }}>Run your first check</h3>
          <p className="t-body muted" style={{ maxWidth: 360, margin: "0 auto 24px" }}>
            Saved screenings appear here so you can track your portfolio's climate footprint over time.
          </p>
          <button className="btn" onClick={() => navigate("/screen")}>Check my portfolio →</button>
        </div>
      )}

      {!loading && portfolios.length > 0 && (
        <div className="card" style={{ overflow: "hidden" }}>
          {/* Table header */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "2fr 1fr 1fr 1fr auto",
              gap: 16, padding: "12px 22px",
              borderBottom: "1px solid var(--line)",
              background: "var(--surface-2)",
            }}
            className="t-eyebrow"
          >
            <div>Portfolio</div>
            <div>Holdings</div>
            <div>Saved</div>
            <div>Last screened</div>
            <div style={{ width: 80 }} />
          </div>

          {portfolios.map((p, i) => (
            <div
              key={p.id}
              style={{
                display: "grid",
                gridTemplateColumns: "2fr 1fr 1fr 1fr auto",
                gap: 16, padding: "18px 22px",
                borderBottom: i < portfolios.length - 1 ? "1px solid var(--line-2)" : "none",
                alignItems: "center",
              }}
            >
              <div>
                <div style={{ fontWeight: 500 }}>{p.name}</div>
                {p.description && <div className="t-xs muted" style={{ marginTop: 2 }}>{p.description}</div>}
              </div>
              <div className="mono tnum" style={{ fontSize: 15 }}>{p.holding_count}</div>
              <div className="t-sm muted">{formatDate(p.created_at)}</div>
              <div className="t-sm muted">
                {p.last_screened_at ? formatDate(p.last_screened_at) : "—"}
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => navigate(`/screen?portfolio=${p.id}`)}
                >
                  Open →
                </button>
                <button
                  className="btn btn-sm"
                  onClick={() => handleDelete(p.id, p.name)}
                  disabled={deleting === p.id}
                  style={{ background: "var(--risk-soft)", color: "var(--risk-ink)", border: "1px solid color-mix(in oklch, var(--risk) 20%, transparent)" }}
                >
                  {deleting === p.id ? "…" : "Delete"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
