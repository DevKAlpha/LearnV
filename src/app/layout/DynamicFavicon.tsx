import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useTheme } from "@/application/theme/ThemeContext";
import { useLanguageTestProgress } from "@/application/controllers/useLanguageTestProgress";
import { TESTS_PER_LANGUAGE } from "@/infrastructure/data/practice-test-metadata";
import { FAVICON_DEFAULTS, faviconSvg } from "@/shared/ui/brand-tulip";

type DynamicFaviconProps = {
  readiness: number;
};

type PassedTotals = { en: number; ko: number };

const share = (passed: number) => Math.round((passed / TESTS_PER_LANGUAGE) * 100);

function iconContext(pathname: string, readiness: number, passed: PassedTotals) {
  if (pathname.includes("/tests/en") || pathname.includes("/study/english")) {
    return { progress: share(passed.en), surface: "#dce8ff", accent: "#315fd6" };
  }
  if (pathname.includes("/tests/ko") || pathname.includes("/study/korean")) {
    return { progress: share(passed.ko), surface: "#f3dbea", accent: "#b7276b" };
  }
  if (pathname.startsWith("/checklist")) return { progress: readiness, surface: "#e5ecd9", accent: "#4c7137" };
  if (pathname.startsWith("/gks")) return { progress: readiness, surface: "#f1ddeb", accent: "#b7274e" };
  if (pathname.startsWith("/study")) return { progress: readiness, surface: "#e6d2f0", accent: "#78409a" };
  if (pathname.startsWith("/profile")) return { progress: readiness, surface: "#ead8f1", accent: "#825078" };
  return { progress: readiness, surface: "#ead8f1", accent: "#8d42aa" };
}

function createFaviconSvg(pathname: string, readiness: number, dark: boolean, passed: PassedTotals) {
  const context = iconContext(pathname, readiness, passed);
  const progress = Math.max(0, Math.min(100, context.progress));
  return faviconSvg({
    base: dark ? "#211a24" : FAVICON_DEFAULTS.base,
    surface: context.surface,
    ink: dark ? "#fff8f2" : FAVICON_DEFAULTS.ink,
    ring: progress >= 100 ? "#66834d" : context.accent,
    progress,
  });
}

export function DynamicFavicon({ readiness }: DynamicFaviconProps) {
  const location = useLocation();
  const { theme } = useTheme();
  const { totals } = useLanguageTestProgress();

  useEffect(() => {
    const svg = createFaviconSvg(location.pathname, readiness, theme === "dark", totals);
    const href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
    let favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!favicon) {
      favicon = document.createElement("link");
      favicon.rel = "icon";
      document.head.append(favicon);
    }
    favicon.type = "image/svg+xml";
    favicon.href = href;
    document.documentElement.dataset.appContext = location.pathname.includes("/tests/en") || location.pathname.includes("/study/english")
      ? "english"
      : location.pathname.includes("/tests/ko") || location.pathname.includes("/study/korean")
        ? "korean"
        : "general";
  }, [location.pathname, readiness, theme, totals]);

  return null;
}
