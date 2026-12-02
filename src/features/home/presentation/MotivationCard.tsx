import "@/styles/tailwind-study.css";
import { useEffect, useMemo } from "react";
import { useI18n } from "@/application/i18n/I18nContext";
import { useLocalStore } from "@/application/controllers/useLocalStore";
import { useLocalToday } from "@/application/controllers/useLocalToday";
import { useMissionStamps } from "@/application/controllers/useMissions";
import { reviewStore } from "@/application/controllers/useReviewDeck";
import { challengeStickers, recordChallenge, seasonalProgress, weeklyProgress, type ChallengeEvidence } from "@/domain/models/challenges";
import { companionState } from "@/domain/models/companion";
import { activeFestival, daysUntil, upcomingFestival } from "@/domain/models/cultural-calendar";
import { fadingConcepts } from "@/domain/models/learner-model";
import type { LearningJourneyState } from "@/domain/models/learning-journey";
import { pickOfTheDay } from "@/domain/models/milestones";
import { challengeStore } from "@/infrastructure/data/challenge-store";
import { festivals } from "@/infrastructure/data/cultural-calendar";
import { learnerModelStore } from "@/infrastructure/data/learner-model-store";
import { stickerStore } from "@/infrastructure/data/sticker-store";
import { festivalLessons } from "@/infrastructure/i18n/cultural-calendar-copy";
import { motivationCopy } from "@/infrastructure/i18n/motivation-copy";
import { earnStoredSticker } from "@/shared/effects/celebrate";
import { Companion } from "@/shared/ui/Companion";

/**
 * Home's motivation card (Phase 10.6): the companion, this week's challenge, the seasonal one
 * while a Korean festival lasts, and a process tip of the day. Progress is read from saved
 * evidence; a completed challenge is recorded once and earns its sticker. Lazy.
 */
export function MotivationCard({ journey, planComplete }: { journey: LearningJourneyState; planComplete: boolean }) {
  const { locale } = useI18n();
  const copy = motivationCopy[locale];
  const today = useLocalToday();
  const model = useLocalStore(learnerModelStore);
  const review = useLocalStore(reviewStore);
  const missionStamps = useMissionStamps();
  const completed = useLocalStore(challengeStore);

  const evidence = useMemo<ChallengeEvidence>(() => ({
    activeDates: journey.activeDates,
    days: model.days,
    reviewDays: review.days,
    missionStamps,
    practices: journey.recentActivities.filter((event) => event.kind === "practice"),
  }), [journey.activeDates, journey.recentActivities, model.days, review.days, missionStamps]);
  const weekly = weeklyProgress(today, evidence);
  const active = activeFestival(today, festivals);
  const seasonal = seasonalProgress(active, evidence);
  const upcoming = active ? null : upcomingFestival(today, festivals, 21);
  const fading = useMemo(() => fadingConcepts(model, new Date(`${today}T12:00:00`)).length, [model, today]);
  const companion = companionState({ place: "home", practisedToday: journey.activeDates.includes(today), planComplete, fading });
  const tip = pickOfTheDay(copy.companion.tips, today);
  const festivalName = (id: keyof typeof festivalLessons) => locale === "ko" ? festivalLessons[id].hangul : festivalLessons[id].name[locale];
  const dateFormat = new Intl.DateTimeFormat({ es: "es-ES", en: "en-GB", ko: "ko-KR" }[locale], { day: "numeric", month: "long", timeZone: "UTC" });

  // A completed challenge is recorded once; its sticker arrives as a surprise, never taken back.
  const weeklyKey = weekly.done && !completed.weeks[weekly.week.key] ? weekly.week.key : null;
  const seasonalKey = seasonal?.done && !completed.seasons[seasonal.key] ? seasonal.key : null;
  useEffect(() => {
    if (!weeklyKey && !seasonalKey) return;
    challengeStore.refresh();
    const now = new Date();
    if (weeklyKey) challengeStore.set((state) => recordChallenge(state, "weeks", weeklyKey, now));
    if (seasonalKey) challengeStore.set((state) => recordChallenge(state, "seasons", seasonalKey, now));
    const held = stickerStore.refresh().earned;
    const fresh = challengeStickers(challengeStore.get()).filter((id) => !held[id]);
    for (const id of fresh) earnStoredSticker(id, locale);
  }, [weeklyKey, seasonalKey, locale]);

  return (
    <section className="ui-panel my-3 gap-3 p-[clamp(14px,3vw,22px)] text-left" aria-labelledby="motivation-title" data-motivation-card data-weekly-challenge={weekly.id}>
      <Companion pose={companion.pose} message={copy.companion.messages[companion.message](fading)} />
      <div className="grid gap-1.5">
        <span className="eyebrow" id="motivation-title">{copy.challenges.kicker}</span>
        <strong className="text-lg leading-snug">{copy.challenges.weekly[weekly.metric](weekly.target)}</strong>
        <div className="flex flex-wrap items-center gap-3">
          <progress className="h-3 min-w-40 flex-1 accent-current" max={weekly.target} value={Math.min(weekly.value, weekly.target)} aria-labelledby="motivation-title" />
          <span className="count-pill">{copy.challenges.progress(weekly.value, weekly.target)}</span>
        </div>
        <small>{weekly.done ? copy.challenges.done : copy.challenges.ends(dateFormat.format(new Date(`${weekly.week.end}T12:00:00Z`)))}</small>
      </div>
      {seasonal && (
        <div className="grid gap-1 rounded-2xl border-2 border-dashed border-edge p-3" data-seasonal-challenge={seasonal.festival}>
          <strong>{seasonal.done ? copy.challenges.seasonalDone(festivalName(seasonal.festival)) : copy.challenges.seasonal(festivalName(seasonal.festival), seasonal.target)}</strong>
          <span>{copy.challenges.progress(seasonal.value, seasonal.target)}</span>
        </div>
      )}
      {upcoming && <p className="m-0 text-sm">{copy.challenges.upcoming(festivalName(upcoming.id), daysUntil(today, upcoming.start))}</p>}
      <small>{copy.challenges.rewards}</small>
      {tip && <p className="m-0 border-x-0 border-b-0 border-t-2 border-dashed border-current/25 pt-3 text-sm"><strong>{copy.companion.tipLabel}:</strong> {tip}</p>}
    </section>
  );
}
