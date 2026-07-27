import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// Self-hosted variable fonts — no third-party request at runtime. Fraunces is
// the display face; Inter carries body and UI.
import "@fontsource-variable/fraunces";
import "@fontsource-variable/inter";

import "./index.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
