/**
 * Noto Sans KR ships 130 unicode-range @font-face rules (about 86 KB of CSS). They load after
 * the first render instead of inside the startup stylesheet: Korean text shows the operating
 * system's Korean font for that moment, then swaps. The font stack deliberately does not name
 * those system fonts: on Windows, Malgun Gothic would then also draw symbols such as arrows
 * that Segoe UI lacks, changing their metrics.
 */
let loading: Promise<void> | null = null;

export function loadKoreanFont(): Promise<void> {
  loading ??= import("@fontsource-variable/noto-sans-kr/wght.css").then(
    () => undefined,
    () => { loading = null; },
  );
  return loading;
}

/** Practising Korean or reading the interface in Korean: load now. Otherwise when the browser is idle. */
export function scheduleKoreanFont({ urgent }: { urgent: boolean }) {
  if (urgent) {
    void loadKoreanFont();
    return;
  }
  const idle = (window as Window & { requestIdleCallback?: Window["requestIdleCallback"] }).requestIdleCallback;
  if (idle) idle(() => void loadKoreanFont(), { timeout: 1_500 });
  else setTimeout(() => void loadKoreanFont(), 600);
}

/** Routes whose main content is Korean. */
export const isKoreanRoute = (pathname: string) => /\/(?:tests\/ko|study\/korean|study\/hangul)(?:\/|$)/.test(pathname);
