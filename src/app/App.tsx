import { lazy, Suspense, useEffect, useState } from "react";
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
import { DynamicFavicon } from "@/app/layout/DynamicFavicon";
import { LanguageSwitcher } from "@/app/layout/LanguageSwitcher";
import { ScrollToTop } from "@/app/routing/ScrollToTop";
import { AppRoutes } from "@/app/routing/AppRoutes";
import { AnimatedRouteView } from "@/app/routing/AnimatedRouteView";
import { RoutePrefetcher } from "@/app/routing/RoutePrefetcher";
import { VisualReadinessGate } from "@/app/routing/VisualReadinessGate";
import { BrandMark } from "@/shared/ui/BrandMark";
import { ThemeToggle } from "@/shared/ui/ThemeToggle";
import { InterviewChatbotLauncher } from "@/features/interview-chatbot/presentation/InterviewChatbotLauncher";
import { isLearningQa } from "@/infrastructure/config/app-scope";
import { QaPreviewNotice } from "@/app/layout/QaPreviewNotice";
import { StoryFolio } from "@/shared/ui/StoryFolio";
import { LibraryQuickAccess } from "@/app/layout/LibraryQuickAccess";
import { SeasonalTheme } from "@/app/layout/SeasonalTheme";
import { SecretWords } from "@/app/layout/SecretWords";
import { TaskBoardQuickAccess } from "@/app/layout/TaskBoardQuickAccess";
import { FloatingTools } from "@/app/layout/FloatingTools";
import "@/styles/learning-floating-tools.css";

const SectionTour = lazy(() => import("@/app/layout/SectionTour").then((module) => ({ default: module.SectionTour })));
// Reminder, scrollbars and cursor: never worth breaking the app for, so a failed load renders nothing.
const IdleEnhancements = lazy(() => import("@/app/layout/IdleEnhancements").then((module) => ({ default: module.IdleEnhancements })).catch(() => ({ default: () => null })));

export function App() {
  const progress = useGksProgress();
  const { copy, locale, setLearningLocale } = useI18n();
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

  useEffect(() => {
    const requestIdle = (window as unknown as { requestIdleCallback?: Window["requestIdleCallback"] }).requestIdleCallback;
    if (requestIdle) {
      const request = requestIdle(() => setTourReady(true), { timeout: 900 });
      return () => window.cancelIdleCallback?.(request);
    }
    const timer = setTimeout(() => setTourReady(true), 350);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="app-shell app-shell--storybook">
      <ScrollToTop />
      <RoutePrefetcher />
      <DynamicFavicon readiness={progress.score} />
      <SeasonalTheme />
      <SecretWords />
      <a className="skip-link" href="#main-content">{copy.app.skipLink}</a>

      <header className="app-chrome">
        <Link className="desktop-brand" to="/" aria-label={`LearnV · ${copy.nav.home}`}>
          <div className="brand-mark"><BrandMark /></div>
          <div>
            <strong>LearnV</strong>
            <span>{copy.app.tagline}</span>
          </div>
        </Link>

        <BottomNav />

        {!isImmersiveLearningExperience ? <LanguageSwitcher /> : (
          <div className="test-theme-toolbar">
            <Link className="mobile-brand" to="/" aria-label="LearnV">
              <span className="mobile-brand__mark" aria-hidden="true"><BrandMark /></span>
              <strong>LearnV</strong>
            </Link>
            <div className="test-theme-toolbar__controls">{learningLocale && learningLocale !== "es" && <ImmersionToggle practice={learningLocale} />}<ThemeToggle compact /><AppGuide /></div>
          </div>
        )}
      </header>

      <main id="main-content" className="main-content">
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
      {tourReady && <Suspense fallback={null}><IdleEnhancements activeDates={learning.journey.activeDates} locale={locale} /></Suspense>}
    </div>
  );
}
