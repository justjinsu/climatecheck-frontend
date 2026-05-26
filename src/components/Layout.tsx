import { NavLink } from "react-router-dom";

const NAV_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/screen", label: "Check", end: false },
  { to: "/portfolios", label: "Portfolios", end: false },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--bg)" }}>
      <header className="ck-nav">
        <div className="ck-nav-inner">
          <NavLink to="/" className={() => "ck-wordmark"} style={{ textDecoration: "none" }}>
            <span className="ck-glyph" aria-hidden="true" />
            <span>ClimateCheck</span>
            <span
              className="mono t-xs muted-2"
              style={{ marginLeft: 6, padding: "2px 6px", border: "1px solid var(--line)", borderRadius: 999 }}
            >
              beta
            </span>
          </NavLink>

          <nav className="ck-nav-links" aria-label="Primary">
            {NAV_LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) => "ck-nav-link" + (isActive ? " is-active" : "")}
              >
                {l.label}
              </NavLink>
            ))}
            <div style={{ width: 1, height: 18, background: "var(--line)", margin: "0 8px" }} />
            <NavLink to="/screen" className="btn btn-sm" style={{ textDecoration: "none" }}>
              Check my portfolio
              <span aria-hidden="true" style={{ marginLeft: 2 }}>→</span>
            </NavLink>
          </nav>
        </div>
      </header>

      <main style={{ flex: 1 }}>
        {children}
      </main>

      <footer style={{ borderTop: "1px solid var(--line)", marginTop: 80, padding: "28px 0 40px", color: "var(--muted)" }}>
        <div
          className="page-wide"
          style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 16, alignItems: "baseline" }}
        >
          <div className="t-sm">ClimateCheck — climate-aware portfolio review.</div>
          <div className="t-xs muted-2" style={{ maxWidth: 520, textAlign: "right" }}>
            Educational only. Not investment advice.{" "}
            <NavLink to="/disclaimer" className="muted-2" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>
              Methodology & disclaimer →
            </NavLink>
          </div>
        </div>
      </footer>
    </div>
  );
}
