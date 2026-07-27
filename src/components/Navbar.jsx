import { Link, useLocation } from "react-router-dom";
import "../styles/Navbar.css";

function Navbar() {
  const location = useLocation();
  const hideOnPaths = ["/login", "/signup"];

  if (hideOnPaths.includes(location.pathname)) return null;

  return (
    <nav className="navbar">
      <Link to="/" className="logo-link">
        <span className="logo-icon">🧭</span>
        <h2>Compass</h2>
      </Link>

      <div className="nav-links">
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/opportunities">Opportunities</Link>
        <Link to="/mentors">Mentors</Link>
        <Link to="/profile">Profile</Link>
      </div>
    </nav>
  );
}

export default Navbar;