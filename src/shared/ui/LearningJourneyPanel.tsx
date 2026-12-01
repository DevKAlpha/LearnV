import { Link } from "react-router-dom";
import type { LearningJourneyController } from "@/application/controllers/useLearningJourney";
import { useI18n } from "@/application/i18n/I18nContext";
import { isLearningQa, resolveAppRoute } from "@/application/qa/qa-learning-scope";
import { JourneyCoverArt, JourneyStatArt } from "./JourneyArtwork";
import { AppIcon } from "@/shared/ui/AppIcon";

type Props = {
  learning: LearningJourneyController;
  compact?: boolean;
  headingId?: string;
  illustrated?: boolean;
};

export function LearningJourneyPanel({ learning, compact = false, illustrated = false, headingId = `learning-journey-title${compact ? "-compact" : ""}` }: Props) {
  const { copy } = useI18n();
  const { journey, recommendation, activeMinutes, practicedSkills } = learning;
  const streakUnit = journey.currentStreak === 1 ? copy.journey.day : copy.journey.days;
  const recommendationText = copy.journey.recommendations[isLearningQa && recommendation.id === "documents" ? "continue" : recommendation.id];

  return (
    <section className={`learning-journey${compact ? " learning-journey--compact" : ""}${illustrated ? " learning-journey--illustrated" : ""}`} aria-labelledby={headingId}>
      <div className="learning-journey__heading">
        <div>
          <span className="eyebrow">{copy.journey.kicker}</span>
          <h2 id={headingId}>{copy.journey.title}</h2>
          {!compact && <p>{copy.journey.intro}</p>}
        </div>
        {illustrated && <JourneyCoverArt />}
        {!illustrated && <span className="learning-journey__flame" aria-hidden="true">{journey.currentStreak > 0 ? <AppIcon name="flame" className="app-icon--glyph" /> : "✦"}</span>}
      </div>

      <div className="learning-journey__stats">
        <div className="learning-journey__stat learning-journey__stat--streak">{illustrated && <JourneyStatArt kind="streak" />}<strong>{journey.currentStreak}</strong><span>{streakUnit}<small>{copy.journey.currentStreak}</small></span></div>
        <div className="learning-journey__stat">{illustrated && <JourneyStatArt kind="best" />}<strong>{journey.longestStreak}</strong><span>{copy.journey.days}<small>{copy.journey.longestStreak}</small></span></div>
        <div className="learning-journey__stat">{illustrated && <JourneyStatArt kind="sessions" />}<strong>{journey.sessionCount}</strong><span><small>{copy.journey.sessions}</small></span></div>
        <div className="learning-journey__stat">{illustrated && <JourneyStatArt kind="time" />}<strong>{activeMinutes}</strong><span><small>{copy.journey.activeMinutes}</small></span></div>
        {!compact && <div className="learning-journey__stat">{illustrated && <JourneyStatArt kind="skills" />}<strong>{practicedSkills}</strong><span><small>{copy.journey.practicedSkills}</small></span></div>}
      </div>

      <div className="learning-recommendation">
        <div><span>{copy.journey.recommendation}</span><p>{recommendationText}</p></div>
        <Link to={resolveAppRoute(recommendation.route)}>{copy.journey.openRecommendation}<span aria-hidden="true"><AppIcon name="arrow-right" className="app-icon--glyph" /></span></Link>
      </div>
      {!compact && <p className="learning-journey__privacy"><span aria-hidden="true">⌁</span> {copy.journey.privacy}</p>}
    </section>
  );
}
