import { NavLink, Outlet, Link } from "react-router-dom";

export function AppShell() {
  return (
    <>
      <header style={{ borderBottom: "1px solid var(--line)", background: "#fff" }}>
        <div className="wrap flex items-center justify-between gap-4" style={{ minHeight: 64 }}>
          <Link to="/" style={{ textDecoration: "none", color: "inherit" }}>
            <h3>ZionWave</h3>
          </Link>
          <nav className="tabs flex gap-1" aria-label="Main">
            <NavLink to="/dashboard">Projects</NavLink>
            <NavLink to="/studio">Record</NavLink>
            <NavLink to="/settings">Settings</NavLink>
          </nav>
        </div>
      </header>
      <main className="wrap" style={{ padding: "28px 20px 64px" }}>
        <Outlet />
      </main>
    </>
  );
}
