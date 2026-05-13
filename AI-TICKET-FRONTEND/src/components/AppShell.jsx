import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function AppShell({ children }) {
  const { logout, token, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-block">
          <div className="brand-badge">AI</div>
          <div>
            <p className="eyebrow">Support workflow</p>
            <h1>Ticket Command</h1>
          </div>
        </div>

        <nav className="nav-links">
          <NavLink to="/">Dashboard</NavLink>
          {user?.role === "admin" ? <NavLink to="/team">Team Control</NavLink> : null}
        </nav>

        <div className="sidebar-footer">
          <div className="profile-card">
            <p>{user?.email}</p>
            <span>{user?.role || "guest"}</span>
          </div>
          {token ? (
            <button type="button" className="ghost-button" onClick={handleLogout}>
              Sign out
            </button>
          ) : null}
        </div>
      </aside>

      <main className="content-shell">{children}</main>
    </div>
  );
}
