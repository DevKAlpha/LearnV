import "@/styles/routes/profile-page.css";
import "@/styles/advanced-path.css";
import { lazy, Suspense, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguageTestProgress } from "@/application/controllers/useLanguageTestProgress";
import { useI18n } from "@/application/i18n/I18nContext";
import { BrandMark } from "@/shared/ui/BrandMark";
import type { LearningJourneyController } from "@/application/controllers/useLearningJourney";
import { LearningJourneyPanel } from "@/shared/ui/LearningJourneyPanel";
import { getLanguagePathSummary as getLanguagePath } from "@/infrastructure/data/language-path-summary";
import { advancedPathCopy } from "@/infrastructure/i18n/advanced-path-copy";
import { SceneArt } from "@/shared/ui/SceneArt";
import { DeviceBackupPanel } from "./DeviceBackupPanel";
import { ApplicantProfileEditor } from "./ApplicantProfileEditor";
import { WeeklySummaryCard } from "./WeeklySummaryCard";
import { RemindersPanel } from "./RemindersPanel";
import { StickerCollection } from "./StickerCollection";
import { EffectsPanel } from "./EffectsPanel";
import { immersionCopy } from "@/infrastructure/i18n/immersion-copy";
import { earnStoredSticker } from "@/shared/effects/celebrate";
import { useApplicantProfile, useGksCycle } from "@/application/controllers/useApplicantProfile";
import { useMeasuredLevels } from "@/application/controllers/useMeasuredLevels";
import { gksProfileCopy } from "@/infrastructure/i18n/gks-profile-copy";
import { syncApiBase } from "@/infrastructure/sync/sync-config";
import "@/styles/profile-learning-summary.css";
import { AppIcon } from "@/shared/ui/AppIcon";

// Only builds with an account API ship the panel (it brings the API client and zod).
const AccountSyncPanel = lazy(() => import("./AccountSyncPanel").then((module) => ({ default: module.AccountSyncPanel })));

export function ProfilePage({ score, learning }: { score: number; learning: LearningJourneyController }) {
  const { copy, locale } = useI18n();
  const { progress, totals } = useLanguageTestProgress();
  const englishPath = getLanguagePath("en", progress.en);
  const koreanPath = getLanguagePath("ko", progress.ko);
  const advancedCopy = advancedPathCopy[locale];
  const [creditTaps, setCreditTaps] = useState(0);
  const [tulipTaps, setTulipTaps] = useState(0);
  const easterEggVisible = creditTaps >= 5;
  const tapCredit = () => {
    const next = Math.min(5, creditTaps + 1);
    setCreditTaps(next);
    if (next === 5 && creditTaps < 5) earnStoredSticker("credit", locale);
  };
  // Touch alternative to typing "tulip": three taps on the profile tulip make it bloom.
  const tapTulip = () => {
    const next = tulipTaps + 1;
    setTulipTaps(next % 3);
    if (next === 3) earnStoredSticker("tulip", locale, "bloom");
  };

  // Levels come from the furthest stage passed or unlocked per skill (not average best scores).
  const { profile } = useApplicantProfile();
  const cycle = useGksCycle();
  const levels = useMeasuredLevels();
  const profileCopy = gksProfileCopy[locale];
  const koreanLevel = levels.ko.band === "none" ? copy.profile.topikPending : profileCopy.profile.koreanBands[levels.ko.band];
  const englishLevel = levels.en.band === "none" ? copy.profile.cefrPending : profileCopy.profile.englishBands[levels.en.band];

  return (
    <div className="page profile-page">
      <header className="profile-hero story-masthead">
        <div className="story-masthead__copy">
          <button type="button" className="profile-avatar profile-avatar--button" aria-label={immersionCopy[locale].stickers.items.tulip.name} onClick={tapTulip}><BrandMark /></button>
          <span className="eyebrow">{copy.profile.local}</span>
          <h1>{copy.profile.title}</h1>
          <p>{copy.profile.intro}</p>
        </div>
        <div className="story-masthead__art"><SceneArt scene="garden" eager /><span aria-hidden="true">✦ / 05</span></div>
      </header>

      <Link className="profile-score" to="/study" title={copy.home.start}>
        <span>{copy.profile.readiness}</span><strong>{score}%</strong><div><i style={{ width: `${score}%` }} /></div>
      </Link>

      <section className="profile-fields">
        <div className="profile-field"><small>{copy.profile.nationality}</small><strong>{copy.profile.nationalityValue}</strong></div>
        <div className="profile-field"><small>{copy.profile.major}</small><strong>{profile.targetMajor || profileCopy.profile.majorEmpty}</strong></div>
        <div className="profile-field"><small>{copy.profile.korean}</small><strong>{koreanPath.advancedUnlocked ? advancedCopy.koreanTitle : koreanLevel}{(levels.ko.band !== "none" || koreanPath.advancedUnlocked) && <em> · {koreanPath.advancedUnlocked ? koreanPath.completed : totals.ko}/{koreanPath.track.stages.length} {copy.profile.testsCompleted}</em>}</strong></div>
        <div className="profile-field"><small>{copy.profile.english}</small><strong>{englishPath.advancedUnlocked ? advancedCopy.title : englishLevel}{(levels.en.band !== "none" || englishPath.advancedUnlocked) && <em> · {englishPath.advancedUnlocked ? englishPath.completed : totals.en}/{englishPath.track.stages.length} {copy.profile.testsCompleted}</em>}</strong></div>
      </section>
      {(englishPath.advancedUnlocked || koreanPath.advancedUnlocked) && <p className="advanced-path-notice">{advancedCopy.notice}</p>}

      <ApplicantProfileEditor />

      <LearningJourneyPanel learning={learning} illustrated />
      <WeeklySummaryCard journey={learning.journey} />
      <StickerCollection longestStreak={learning.journey.longestStreak} />
      <RemindersPanel />
      <EffectsPanel />

      <section className="profile-cycle">
        <span className="eyebrow">{copy.profile.targetCycle}</span><h2>{profileCopy.cycle.cycle(cycle.entryYear)} · {profileCopy.cycle.phases[cycle.phase].title}</h2><p>{copy.home.cycleNote}</p>
        <Link to="/gks">{copy.profile.radar} <AppIcon name="arrow-right" className="app-icon--glyph" /></Link>
      </section>

      {syncApiBase && <Suspense fallback={null}><AccountSyncPanel locale={locale} /></Suspense>}

      <DeviceBackupPanel locale={locale} />

      <footer className={easterEggVisible ? "profile-credit is-revealed" : "profile-credit"}>
        {/* Easter egg: five taps (or Enter/Space presses) reveal a message. */}
        <button type="button" className="profile-credit__button" onClick={tapCredit}>
          <span aria-hidden="true">© 2026 · </span>{copy.profile.developedBy}{" "}
          {easterEggVisible
            ? <strong aria-live="polite">ninininini <span aria-hidden="true">😘 💜</span></strong>
            : "DevKAlpha"}
        </button>
      </footer>
    </div>
  );
}
