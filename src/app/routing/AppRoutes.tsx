import { lazy } from "react";
import { Navigate, Route, Routes, type Location } from "react-router-dom";
import type { useGksProgress } from "@/application/controllers/useGksProgress";
import type { LearningJourneyController } from "@/application/controllers/useLearningJourney";
import { loadWithAssetRecovery } from "@/app/routing/asset-recovery";
import { HomePage } from "@/features/home/presentation/HomePage";
import { isLearningQa, isAppRouteAvailable } from "@/application/qa/qa-learning-scope";
import { syncApiBase } from "@/infrastructure/sync/sync-config";

const recoverable = <T,>(loader: () => Promise<T>) => {
  let pending: Promise<T> | undefined;
  const load = () => pending ??= loader().catch((error) => {
    pending = undefined;
    throw error;
  });
  return Object.assign(() => loadWithAssetRecovery(load), { preload: load });
};
const loadGksPage = recoverable(() => import("@/features/scholarship/presentation/GksPage").then((module) => ({ default: module.GksPage })));
const loadStudyPage = recoverable(() => import("@/features/study/presentation/pages/StudyPage").then((module) => ({ default: module.StudyPage })));
const loadLanguageStudyPage = recoverable(() => import("@/features/study/presentation/pages/LanguageStudyPage").then((module) => ({ default: module.LanguageStudyPage })));
const loadInterviewPrepPage = recoverable(() => import("@/features/study/presentation/pages/InterviewPrepPage").then((module) => ({ default: module.InterviewPrepPage })));
const loadWrittenSimulatorPage = recoverable(() => import("@/features/study/presentation/pages/WrittenSimulatorPage").then((module) => ({ default: module.WrittenSimulatorPage })));
const loadReviewPage = recoverable(() => import("@/features/study/presentation/pages/ReviewPage").then((module) => ({ default: module.ReviewPage })));
const loadHangulPage = recoverable(() => import("@/features/study/presentation/pages/HangulPage").then((module) => ({ default: module.HangulPage })));
const loadWritingLabPage = recoverable(() => import("@/features/study/presentation/pages/WritingLabPage").then((module) => ({ default: module.WritingLabPage })));
const loadMissionsPage = recoverable(() => import("@/features/study/presentation/pages/MissionsPage").then((module) => ({ default: module.MissionsPage })));
const loadPlacementPage = recoverable(() => import("@/features/study/presentation/pages/PlacementPage").then((module) => ({ default: module.PlacementPage })));
const loadTestPathPage = recoverable(() => import("@/features/study/presentation/pages/TestPathPage").then((module) => ({ default: module.TestPathPage })));
const loadCycleSessionPage = recoverable(() => import("@/features/study/presentation/pages/CycleSessionPage").then((module) => ({ default: module.CycleSessionPage })));
const loadChecklistPage = recoverable(() => import("@/features/documents/presentation/ChecklistPage").then((module) => ({ default: module.ChecklistPage })));
const loadProfilePage = recoverable(() => import("@/features/profile/presentation/ProfilePage").then((module) => ({ default: module.ProfilePage })));
const loadAccountVerifyPage = recoverable(() => import("@/features/profile/presentation/AccountVerifyPage").then((module) => ({ default: module.AccountVerifyPage })));

const GksPage = lazy(loadGksPage);
const StudyPage = lazy(loadStudyPage);
const LanguageStudyPage = lazy(loadLanguageStudyPage);
const InterviewPrepPage = lazy(loadInterviewPrepPage);
const WrittenSimulatorPage = lazy(loadWrittenSimulatorPage);
const ReviewPage = lazy(loadReviewPage);
const HangulPage = lazy(loadHangulPage);
const WritingLabPage = lazy(loadWritingLabPage);
const MissionsPage = lazy(loadMissionsPage);
const PlacementPage = lazy(loadPlacementPage);
const TestPathPage = lazy(loadTestPathPage);
const CycleSessionPage = lazy(loadCycleSessionPage);
const ChecklistPage = lazy(loadChecklistPage);
const ProfilePage = lazy(loadProfilePage);
const AccountVerifyPage = lazy(loadAccountVerifyPage);

export async function preloadAppRoute(pathname: string): Promise<boolean> {
  if (!isAppRouteAvailable(pathname)) return false;
  try {
    if (pathname === "/gks") await loadGksPage.preload();
    else if (pathname === "/study") await loadStudyPage.preload();
    else if (/^\/study\/(english|korean)$/.test(pathname)) await loadLanguageStudyPage.preload();
    else if (pathname === "/study/interviews") await loadInterviewPrepPage.preload();
    else if (pathname === "/study/written-simulator") await loadWrittenSimulatorPage.preload();
    else if (pathname === "/study/review") await loadReviewPage.preload();
    else if (pathname === "/study/hangul") await loadHangulPage.preload();
    else if (pathname === "/study/writing-lab") await loadWritingLabPage.preload();
    else if (pathname === "/study/level-test") await loadPlacementPage.preload();
    else if (/^\/study\/missions(?:\/[\w-]+)?$/.test(pathname)) await loadMissionsPage.preload();
    else if (/^\/tests\/(en|ko)$/.test(pathname)) await loadTestPathPage.preload();
    else if (/^\/tests\/(en|ko)\/.+/.test(pathname)) await loadCycleSessionPage.preload();
    else if (pathname === "/checklist") await loadChecklistPage.preload();
    else if (pathname === "/profile") await loadProfilePage.preload();
    return true;
  } catch {
    // Speculative work must never reload the page the user is currently using.
    return false;
  }
}

type Progress = ReturnType<typeof useGksProgress>;

type AppRoutesProps = {
  location: Location;
  progress: Progress;
  learning: LearningJourneyController;
};

export function AppRoutes({ location, progress, learning }: AppRoutesProps) {
  return (
    <Routes location={location}>
      <Route path="/" element={<HomePage {...progress} learning={learning} />} />
      {!isLearningQa && <Route path="/gks" element={<GksPage />} />}
      <Route path="/study" element={<StudyPage learning={learning} />} />
      <Route path="/study/english" element={<LanguageStudyPage language="en" />} />
      <Route path="/study/korean" element={<LanguageStudyPage language="ko" />} />
      <Route path="/study/interviews" element={<InterviewPrepPage learning={learning} />} />
      <Route path="/study/written-simulator" element={<WrittenSimulatorPage />} />
      <Route path="/study/review" element={<ReviewPage />} />
      <Route path="/study/hangul" element={<HangulPage />} />
      <Route path="/study/writing-lab" element={<WritingLabPage />} />
      <Route path="/study/level-test" element={<PlacementPage />} />
      <Route path="/study/missions" element={<MissionsPage />} />
      <Route path="/study/missions/:missionId" element={<MissionsPage />} />
      <Route path="/tests/:language" element={<TestPathPage />} />
      <Route path="/tests/:language/:stageId" element={<CycleSessionPage />} />
      {!isLearningQa && <Route path="/checklist" element={<ChecklistPage {...progress} />} />}
      {!isLearningQa && <Route path="/profile" element={<ProfilePage score={progress.score} learning={learning} />} />}
      {syncApiBase && <Route path="/account/verify" element={<AccountVerifyPage />} />}
      <Route path="*" element={<Navigate to={isLearningQa ? "/study" : "/"} replace />} />
    </Routes>
  );
}
