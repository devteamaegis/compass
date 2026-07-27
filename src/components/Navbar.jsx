import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import CompassRose from "./art/CompassRose";
import Icon from "./Icon";
import "../styles/Navbar.css";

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

  // The bar gains its border and shadow only once the page has moved, so the
  // landing hero starts edge to edge. Seeded at first render (restored scroll
  // position on reload) rather than set from inside the effect.
  const [lifted, setLifted] = useState(() => window.scrollY > 12);

  useEffect(() => {
    const onScroll = () => setLifted(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (HIDE_ON.includes(pathname)) return null;

  // Closing the mobile menu is driven by the click that navigates, not by an
  // effect watching the path — an effect here would set state synchronously on
  // every route change.
  const close = () => setOpen(false);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <header className={`navbar ${lifted ? "is-lifted" : ""}`}>
      <div className="navbar-inner">
        <Link to={user ? "/dashboard" : "/"} className="brand" onClick={close}>
          <CompassRose size={26} className="brand-mark" />
          <span className="brand-name">Compass</span>
        </Link>

        <nav className={`nav-links ${open ? "is-open" : ""}`}>
          {user &&
            APP_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) => (isActive ? "nav-link is-active" : "nav-link")}
                onClick={close}
              >
                {link.label}
              </NavLink>
            ))}

          <div className="nav-actions">
            {user ? (
              <>
                <span className="nav-user">{profile?.firstName || user.email}</span>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => { close(); handleSignOut(); }}>
                  <Icon name="LogOut" size={15} /> Sign out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm" onClick={close}>Sign in</Link>
                <Link to="/signup" className="btn btn-primary btn-sm" onClick={close}>
                  Get started <Icon name="ArrowRight" size={15} />
                </Link>
              </>
            )}
          </div>
        </nav>

        <button
          type="button"
          className="nav-toggle"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          <Icon name={open ? "X" : "Menu"} size={20} />
        </button>
      </div>
    </header>
  );
}

export default Navbar;
