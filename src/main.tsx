import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "./theme/ThemeProvider";
import { App } from "./App";

import "./styles/fonts.css";
import "./styles/tokens.css";
import "./styles/reset.css";
import "./styles/globals.css";
import "./styles/primitives.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
);
