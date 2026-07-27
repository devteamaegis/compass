import CompassRose from "./art/CompassRose";
import "../styles/components.css";

function PageLoader({ message = "Loading…" }) {
  return (
    <div className="page-loader">
      <CompassRose size={40} spin className="page-loader-mark" />
      <p>{message}</p>
    </div>
  );
}

export default PageLoader;
