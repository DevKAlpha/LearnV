import "@/styles/tailwind-study.css";
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useI18n } from "@/application/i18n/I18nContext";
import { useExerciseBanks } from "@/application/controllers/useExerciseBanks";
import { useLanguageTestProgress } from "@/application/controllers/useLanguageTestProgress";
import { useLocalStore } from "@/application/controllers/useLocalStore";
import { helpLocaleOf, helpText, type HelpLocale } from "@/domain/models/exercise";
import type { TestLanguage } from "@/domain/models/language-test";
import { companionState } from "@/domain/models/companion";
import { fadingReviewStage, masteryMap, type MasteryEntry, type MasteryState } from "@/domain/models/mastery-map";
import { conceptLabels } from "@/infrastructure/data/exercises/concept-labels";
import { isLanguageStageMetadataUnlocked } from "@/infrastructure/data/language-path-summary";
import { learnerModelStore } from "@/infrastructure/data/learner-model-store";
import { foundationStageMetadata } from "@/infrastructure/data/practice-test-metadata";
import { motivationCopy } from "@/infrastructure/i18n/motivation-copy";
import { Companion } from "@/shared/ui/Companion";
import { LoadingSkeleton } from "@/shared/ui/LoadingSkeleton";

const BADGE: Record<MasteryState, string> = {
  mastered: "border-ink bg-accent text-ink",
  fading: "border-ink bg-paper text-fg border-dashed",
  learning: "border-edge bg-cream text-fg",
  next: "border-edge bg-paper text-fg border-dotted",
};

/**
 * The mastery map of one language (Phase 10.6): each concept met, by skill, with its state and the
 * evidence behind it, as a text table (never colour alone). "Review what is fading" opens a cycle
 * that practises the fading concepts first. Loaded lazily with the language's banks.
 */
export function MasteryMap({ language }: { language: TestLanguage }) {
  const { copy: app, locale } = useI18n();
  const copy = motivationCopy[locale].mastery;
  const banks = useExerciseBanks(language);
  const { progress } = useLanguageTestProgress();
  const model = useLocalStore(learnerModelStore);
  const trackProgress = progress[language];

  const map = useMemo(() => {
    if (!banks) return null;
    const stages = foundationStageMetadata[language].map((stage) => ({
      id: stage.id, skill: stage.skill, order: stage.order,
      concepts: banks[stage.id] ? Object.keys(banks[stage.id]!.concepts) : [`${language}:${stage.skill}`],
    }));
    return masteryMap({ stages, progress: trackProgress, isUnlocked: (id) => isLanguageStageMetadataUnlocked(language, id, trackProgress), model, now: new Date() });
  }, [banks, language, trackProgress, model]);

  const label = (entry: MasteryEntry) => {
    const help = conceptLabels[entry.concept];
    if (help) return <span lang={helpLocaleOf(help, locale as HelpLocale) ?? undefined}>{helpText(help, locale as HelpLocale)}</span>;
    const skill = entry.concept.split(":")[1] as keyof typeof app.analysis.skillLabels;
    return copy.general(app.analysis.skillLabels[skill] ?? skill);
  };

  const titleId = `mastery-map-${language}`;
  if (!map) return <LoadingSkeleton label={app.common.loadingContent} lines={4} />;
  const review = fadingReviewStage(map, (id) => isLanguageStageMetadataUnlocked(language, id, trackProgress));
  const totals = map.reduce((sum, skill) => ({
    mastered: sum.mastered + skill.counts.mastered, fading: sum.fading + skill.counts.fading,
    learning: sum.learning + skill.counts.learning, next: sum.next + skill.counts.next,
  }), { mastered: 0, fading: 0, learning: 0, next: 0 });

  const buddy = companionState({ place: "mastery", mastered: totals.mastered, fading: totals.fading });

  return (
    <section id="mastery-map" className="ui-panel my-4 gap-3 p-[clamp(16px,4vw,28px)] text-left" aria-labelledby={titleId} data-mastery-map={language}>
      <div className="grid gap-1">
        <span className="eyebrow">{copy.kicker}</span>
        <h2 id={titleId} className="m-0 text-[clamp(1.2rem,3.4vw,1.5rem)] leading-tight">{copy.title(copy.languages[language])}</h2>
        <p className="m-0 text-sm leading-relaxed">{copy.intro}</p>
      </div>
      <Companion size="sm" pose={buddy.pose} message={motivationCopy[locale].companion.messages[buddy.message](totals.fading)} />
      <p className="m-0 font-bold">{copy.counts(totals)}</p>
      {review ? (
        <p className="m-0 flex flex-wrap items-center gap-2">
          <Link className="ui-btn inline-flex items-center border-ink bg-accent px-4 text-ink no-underline" to={`/tests/${language}/${review.stageId}?focus=fading`}>{copy.review(totals.fading)}</Link>
          <small>{copy.reviewHint}</small>
        </p>
      ) : totals.mastered + totals.learning > 0 && <p className="m-0 text-sm">{copy.nothingFades}</p>}
      <div className="grid gap-2">
        {map.map((skill) => (
          <details key={skill.skill} className="rounded-2xl border-2 border-edge p-3" open={skill.counts.fading > 0} data-mastery-skill={skill.skill}>
            <summary className="cursor-pointer py-2 font-extrabold">
              {app.analysis.skillLabels[skill.skill]} <small className="font-normal">· {copy.counts(skill.counts)}</small>
            </summary>
            {skill.entries.length === 0 ? <p className="mb-0 text-sm">{copy.empty}</p> : (
              <table className="mt-2 w-full border-collapse text-left text-sm">
                <caption className="sr-only">{app.analysis.skillLabels[skill.skill]}</caption>
                <thead>
                  <tr className="border-b-2 border-edge">
                    <th scope="col" className="py-1 pr-2">{copy.columns.concept}</th>
                    <th scope="col" className="py-1 pr-2">{copy.columns.state}</th>
                    <th scope="col" className="py-1">{copy.columns.evidence}</th>
                  </tr>
                </thead>
                <tbody>
                  {skill.entries.map((entry) => (
                    <tr key={entry.concept} className="border-b border-current/20 align-top" data-mastery-state={entry.state}>
                      <th scope="row" className="py-1.5 pr-2 font-bold">{label(entry)}</th>
                      <td className="py-1.5 pr-2"><span className={`inline-block rounded-full border-2 px-2 text-xs font-extrabold ${BADGE[entry.state]}`}>{copy.states[entry.state]}</span></td>
                      <td className="py-1.5">{entry.answers === 0 ? copy.notYet : `${copy.firstTry(entry.firstTry, entry.answers)} · ${copy.daysAgo(entry.daysAgo ?? 0)} · ${copy.evidence[entry.evidence]}`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </details>
        ))}
      </div>
    </section>
  );
}
