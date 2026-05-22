import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { LanguageProvider } from "@/providers/LanguageProvider";
import { ThemeProvider } from "@/providers/ThemeProvider";
import { LoadingProvider } from "@/providers/LoadingProvider";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <LoadingProvider>
        <LanguageProvider>
          <App />
        </LanguageProvider>
      </LoadingProvider>
    </ThemeProvider>
  </StrictMode>
);
