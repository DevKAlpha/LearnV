import "@/styles/routes/app-guide-dialog.css";
import { Component, lazy, Suspense, useId, useRef, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import { useI18n } from "@/application/i18n/I18nContext";
import { isAppRouteAvailable } from "@/application/qa/qa-learning-scope";
import { isImmersiveLearningRoute } from "@/application/i18n/learning-locale";
import { requestPageTour } from "@/application/controllers/pageHelpEvents";
import { recordLearningError, resolveLearningDiagnosticArea } from "@/infrastructure/data/learning-error-log";
import { AppIcon } from "@/shared/ui/AppIcon";
import { LoadingSkeleton } from "@/shared/ui/LoadingSkeleton";
import { useModal } from "@/shared/ui/useModal";

const ContextualPageHelp = lazy(() => import("./ContextualPageHelp").then((module) => ({ default: module.ContextualPageHelp })));
const labels = {
  es: { replay: "Volver a ver el recorrido de esta pantalla", overview: "Otras áreas de LearnV", loadError: "No se pudo cargar la ayuda detallada. Puedes cerrar esta ventana y seguir usando la página." },
  en: { replay: "Replay this screen tour", overview: "Other LearnV areas", loadError: "Detailed help could not load. You can close this window and keep using the page." },
  ko: { replay: "이 화면 안내 다시 보기", overview: "LearnV의 다른 영역", loadError: "상세 도움말을 불러오지 못했습니다. 창을 닫고 페이지를 계속 사용할 수 있습니다." },
};

class HelpContentBoundary extends Component<{ children: ReactNode; fallback: ReactNode; route: string }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error) {
    recordLearningError({ area: resolveLearningDiagnosticArea(this.props.route) ?? "study-overview", route: this.props.route, code: "page-help-load-failed", error });
  }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

/** The in-app guide window. Loaded on first open (Phase 9.6), so the startup bundle only carries the "?" button. */
export function AppGuideDialog({ onClose, returnFocusRef }: { onClose: () => void; returnFocusRef: RefObject<HTMLButtonElement | null> }) {
  const { copy, locale, baseLocale } = useI18n();
  const { pathname } = useLocation();
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const id = useId();
  const text = labels[locale];

  useModal({ open: true, onClose, dialogRef, initialFocusRef: closeRef, returnFocusRef });

  return createPortal(
    <div className="app-guide-layer">
      <button className="app-guide-backdrop" type="button" aria-label={copy.guide.close} onClick={onClose} />
      <section ref={dialogRef} className="app-guide-dialog" role="dialog" aria-modal="true" aria-labelledby={`${id}-title`}>
        {/* The content scrolls inside the frame, so the bar keeps clear of the border and its corners. */}
        <div className="app-guide-dialog__scroll">
        <header>
          <div>
            <span className="eyebrow">LearnV · Guide</span>
            <h2 id={`${id}-title`}>{copy.guide.title}</h2>
          </div>
          <button ref={closeRef} type="button" aria-label={copy.guide.close} onClick={onClose}><AppIcon name="close" className="app-icon--glyph" /></button>
        </header>
        <p className="app-guide-dialog__intro">{copy.guide.intro}</p>
        <HelpContentBoundary key={pathname} route={pathname} fallback={<p role="alert">{text.loadError}</p>}>
          <Suspense fallback={<LoadingSkeleton label={copy.common.loadingContent} />}><ContextualPageHelp key={pathname} /></Suspense>
        </HelpContentBoundary>
        <button className="app-guide-tour-button" type="button" onClick={() => {
          onClose();
          window.requestAnimationFrame(() => requestPageTour(baseLocale ?? locale));
        }}><span aria-hidden="true">✦</span>{text.replay}<i aria-hidden="true"><AppIcon name="arrow-right" className="app-icon--glyph" /></i></button>
        <div className="app-guide-controls">
          <strong>{copy.guide.controlsTitle}</strong>
          <ul>{copy.guide.controls.filter((_, index) => !isImmersiveLearningRoute(pathname) || index !== 0).map((control) => <li key={control}>{control}</li>)}</ul>
        </div>
        <details className="app-guide-overview"><summary>{text.overview}</summary>
        <nav className="app-guide-sections" aria-label={text.overview}>
          {copy.guide.sections.filter((section) => isAppRouteAvailable(section.to)).map((section, index) => (
            <article key={section.to}>
              <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <div><strong>{section.title}</strong><p>{section.text}</p></div>
              <Link to={section.to} onClick={onClose}>{section.action}<span aria-hidden="true"><AppIcon name="arrow-right" className="app-icon--glyph" /></span></Link>
            </article>
          ))}
        </nav>
        </details>
        <p className="app-guide-local-note"><span aria-hidden="true"><AppIcon name="check" className="app-icon--glyph" /></span>{copy.guide.localNote}</p>
        </div>
      </section>
    </div>,
    document.body,
  );
}
