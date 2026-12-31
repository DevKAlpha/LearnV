import { lazy, Suspense, useEffect, useState, type CSSProperties } from "react";
import { Link, useLocation } from "react-router-dom";
import { useGksProgress } from "@/application/controllers/useGksProgress";
import { useLearningErrorDiagnostics } from "@/application/controllers/useLearningErrorDiagnostics";
import { useLearningJourney } from "@/application/controllers/useLearningJourney";
import { useAccountAutoSync } from "@/application/controllers/useAccountAutoSync";
import { useI18n } from "@/application/i18n/I18nContext";
import { isImmersiveLearningRoute, resolveLearningLocale } from "@/application/i18n/learning-locale";
import { AppGuide } from "@/app/layout/AppGuide";
import { ImmersionToggle } from "@/app/layout/ImmersionToggle";
import { interfaceLocaleFor, useImmersion } from "@/application/i18n/immersion";
import { BottomNav } from "@/app/layout/BottomNav";
import { LanguageSwitcher } from "@/app/layout/LanguageSwitcher";
import { ScrollToTop } from "@/app/routing/ScrollToTop";
import { AppRoutes } from "@/app/routing/AppRoutes";
import { AnimatedRouteView } from "@/app/routing/AnimatedRouteView";
import { VisualReadinessGate } from "@/app/routing/VisualReadinessGate";
import { BrandMark } from "@/shared/ui/BrandMark";
import { ThemeToggle } from "@/shared/ui/ThemeToggle";
import { InterviewChatbotLauncher } from "@/features/interview-chatbot/presentation/InterviewChatbotLauncher";
import { isLearningQa } from "@/infrastructure/config/app-scope";
import { QaPreviewNotice } from "@/app/layout/QaPreviewNotice";
import { StoryFolio } from "@/shared/ui/StoryFolio";
import { storyChapter, storyNumber } from "@/shared/ui/story-chapter";
import { LibraryQuickAccess } from "@/app/layout/LibraryQuickAccess";
import { SeasonalTheme } from "@/app/layout/SeasonalTheme";
import { TaskBoardQuickAccess } from "@/app/layout/TaskBoardQuickAccess";
import { FloatingTools } from "@/app/layout/FloatingTools";
import { afterHeroPaint } from "@/shared/browser/after-hero-paint";
import { appContextOf } from "@/app/layout/app-context";
import { startJournalCursor } from "@/app/layout/journal-cursor";
import { watchScrolling } from "@/shared/ui/scroll-calm";
import "@/styles/learning-floating-tools.css";
import "@/styles/tool-open.css";
import "@/styles/header-mail.css";

const SectionTour = lazy(() => import("@/app/layout/SectionTour").then((module) => ({ default: module.SectionTour })));
// Reminder, favicon, prefetching and the secret word: never worth breaking the app for, so a failed load renders nothing.
const IdleEnhancements = lazy(() => import("@/app/layout/IdleEnhancements").then((module) => ({ default: module.IdleEnhancements })).catch(() => ({ default: () => null })));

function pageNumberStyle(pathname: string): CSSProperties | undefined {
  const chapter = storyChapter(pathname);
  return chapter === null ? undefined : { "--story-page": `"${storyNumber(chapter)}"` } as CSSProperties;
}

export function App() {
  const progress = useGksProgress();
  const { copy, setLearningLocale } = useI18n();
  const location = useLocation();
  useLearningErrorDiagnostics(location.pathname);
  const learning = useLearningJourney(location.pathname);
  useAccountAutoSync();
  const learningLocale = resolveLearningLocale(location.pathname);
  const isImmersiveLearningExperience = isImmersiveLearningRoute(location.pathname);
  const [tourReady, setTourReady] = useState(false);
  const [visuallyReadyRoute, setVisuallyReadyRoute] = useState<string | null>(null);

  const { preferences: immersion } = useImmersion();
  const interfaceLocale = interfaceLocaleFor(learningLocale, immersion);

  useEffect(() => {
    setLearningLocale(interfaceLocale);
    return () => setLearningLocale(null);
  }, [interfaceLocale, setLearningLocale]);

  // The mobile brand mark takes the route's language colour (app.css): set in the shell, not at idle.
  useEffect(() => { document.documentElement.dataset.appContext = appContextOf(location.pathname); }, [location.pathname]);

  // Story 64: the journal cursor from the first screen, not at idle (journal-cursor.ts).
  useEffect(() => startJournalCursor(), []);
  // Hover lifts wait while the page scrolls, so cards sliding under a resting mouse do not repaint it (scroll-calm.ts).
  useEffect(() => watchScrolling(), []);

  // Tours and idle extras wait for the first route's cover art to paint (Phase 10.9).
  const firstRouteReady = visuallyReadyRoute !== null;
  useEffect(() => {
    if (firstRouteReady) return afterHeroPaint(() => setTourReady(true));
  }, [firstRouteReady]);

  return (
    <div className="app-shell app-shell--storybook">
      <ScrollToTop />
      <SeasonalTheme />
      <a className="skip-link" href="#main-content">{copy.app.skipLink}</a>

      <header className="app-chrome">
        <Link className="desktop-brand" to="/" draggable={false} aria-label={`LearnV · ${copy.nav.home}`}>
          <div className="brand-mark"><BrandMark /></div>
          <div>
            <strong>LearnV</strong>
            <span>{copy.app.tagline}</span>
          </div>
        </Link>

        <BottomNav />

        {!isImmersiveLearningExperience ? <LanguageSwitcher /> : (
          <div className="test-theme-toolbar">
            <Link className="mobile-brand" to="/" draggable={false} aria-label="LearnV">
              <span className="mobile-brand__mark" aria-hidden="true"><BrandMark /></span>
              <strong>LearnV</strong>
            </Link>
            <div className="test-theme-toolbar__controls">{learningLocale && learningLocale !== "es" && <ImmersionToggle practice={learningLocale} />}<ThemeToggle compact /><AppGuide /></div>
          </div>
        )}
      </header>

      {/* The page number printed at the foot of the page (storybook.css): the folio's chapter again. */}
      <main id="main-content" className="main-content" style={pageNumberStyle(location.pathname)}>
        {isLearningQa && <QaPreviewNotice />}
        <StoryFolio pathname={location.pathname} />
        <VisualReadinessGate
          key={location.pathname}
          label={copy.common.loading}
          onReady={() => setVisuallyReadyRoute(location.pathname)}
        >
          <AnimatedRouteView routeKey={location.pathname}>
            <AppRoutes location={location} progress={progress} learning={learning} />
          </AnimatedRouteView>
        </VisualReadinessGate>
      </main>

      <FloatingTools>
        <TaskBoardQuickAccess />
        {!isImmersiveLearningExperience && (
          <>
            <LibraryQuickAccess key={`library-${location.pathname}`} />
            <InterviewChatbotLauncher
              prioritySkill={learning.analysis.priority?.skill}
              adaptiveFocus={learning.interviewAdaptation.focus}
            />
          </>
        )}
      </FloatingTools>

      {tourReady && visuallyReadyRoute === location.pathname && <Suspense fallback={null}><SectionTour /></Suspense>}
      {tourReady && <Suspense fallback={null}><IdleEnhancements readiness={progress.score} /></Suspense>}
    </div>
  );
}
