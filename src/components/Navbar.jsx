import { useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/Navbar.css";

// Signed-out visitors get marketing links; signed-in students get the product.
// Onboarding hides the nav entirely so nothing competes with finishing it.
const APP_LINKS = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/roadmap", label: "Roadmap" },
  { to: "/opportunities", label: "Opportunities" },
  { to: "/mentors", label: "Mentors" },
  { to: "/profile", label: "Profile" },
];

const HIDE_ON = ["/login", "/signup", "/forgot-password", "/onboarding", "/loading"];

function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, profile, signOut } = useAuth();
  const [open, setOpen] = useState(false);

  if (HIDE_ON.includes(pathname)) return null;

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const links = user ? APP_LINKS : [];

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={user ? "/dashboard" : "/"} className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark" aria-hidden="true">🧭</span>
          <span className="brand-name">Compass</span>
        </Link>

        <nav className={`nav-links ${open ? "open" : ""}`}>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
              onClick={() => setOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}

          <div className="nav-actions">
            {user ? (
              <>
                <span className="nav-user">{profile?.firstName || user.email}</span>
                <button type="button" className="btn btn-ghost btn-sm" onClick={handleSignOut}>
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm" onClick={() => setOpen(false)}>
                  Sign in
                </Link>
                <Link to="/signup" className="btn btn-primary btn-sm" onClick={() => setOpen(false)}>
                  Get Started
                </Link>
              </>
            )}
          </div>
        </nav>

        <button
          type="button"
          className="nav-toggle"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}

export default Navbar;
