import "../styles/components.css";

function PageLoader({ message = "Loading…" }) {
  return (
    <div className="page-loader">
      <span className="page-loader-mark" aria-hidden="true">🧭</span>
      <p>{message}</p>
    </div>
  );
}

export default PageLoader;
