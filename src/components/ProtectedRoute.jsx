import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PageLoader from "./PageLoader";

/**
 * Enforces the intended flow: sign in -> finish onboarding -> use the app.
 * Without this, a student could land on an empty dashboard before Compass knows
 * anything about them, which is most of what made the old app feel disconnected.
 */
function ProtectedRoute({ children, requireOnboarding = true }) {
  const { user, loading, needsOnboarding } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader />;

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (requireOnboarding && needsOnboarding) {
    return <Navigate to="/onboarding" replace />;
  }

  return children;
}

export default ProtectedRoute;
