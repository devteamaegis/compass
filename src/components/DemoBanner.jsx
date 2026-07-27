import { isFirebaseConfigured } from "../firebase/firebase";
import "../styles/components.css";

/**
 * Honest about state rather than silently pretending to be connected — the old
 * build failed with a raw `auth/api-key-not-valid` and no explanation.
 */
function DemoBanner() {
  if (isFirebaseConfigured) return null;

  return (
    <div className="demo-banner" role="status">
      <strong>Demo mode.</strong> No Firebase credentials are configured, so accounts and
      answers are saved in this browser only. Copy <code>.env.example</code> to{" "}
      <code>.env</code> and add your Firebase web config to switch on real accounts.
    </div>
  );
}

export default DemoBanner;
