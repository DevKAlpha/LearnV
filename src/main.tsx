import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/manrope/wght.css";
import { App } from "@/app/App";
import { isKoreanRoute, scheduleKoreanFont } from "@/app/korean-font";
import { AppProviders } from "@/app/providers/AppProviders";
import "@/styles/tokens.css";
import "@/styles/tailwind.css";
import "@/styles/app.css";
import "@/styles/light-theme.css";
import "@/styles/desktop-typography.css";
import "@/styles/progressive-navigation.css";
import "@/styles/qa-preview.css";
import "@/styles/language-culture.css";
import "@/styles/language-motion.css";
import "@/styles/storybook.css";
import "@/styles/duo-icons.css";
import "@/styles/content-layout.css";
import "@/styles/small-screens.css";
import "@/styles/touch.css";
import "@/styles/large-screens.css";
import "@/styles/scrollbars.css";
import "@/styles/cutout.css";
import { requestPersistentStorage } from "@/infrastructure/data/storage-persistence";
import { registerServiceWorker } from "@/infrastructure/pwa/register-service-worker";
import { preloadInitialLocale } from "@/application/i18n/I18nContext";
import { scopedStorageKey } from "@/infrastructure/config/app-scope";
import { installPrintSupport } from "@/app/print-support";

// Render once the start-up language is available (Spanish is bundled; EN/KO are small chunks).
void preloadInitialLocale().then(() => {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <AppProviders>
        <App />
      </AppProviders>
    </StrictMode>,
  );
  scheduleKoreanFont({ urgent: document.documentElement.lang === "ko" || isKoreanRoute(window.location.pathname) });
});

// Printable pages: lazy print sheet, closed sections open while printing.
installPrintSupport();

// Installable and usable offline (production builds only).
registerServiceWorker();

// Returning learners get durable storage (avoids eviction, incl. Safari's 7-day rule).
// New visitors are not asked until they have progress worth keeping.
try {
  if (localStorage.getItem(scopedStorageKey("learnv-learning-journey-v1"))) void requestPersistentStorage();
} catch { /* Storage unavailable: nothing to protect. */ }
