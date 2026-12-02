import "@/styles/tailwind-study.css";
import { lazy, Suspense, useId, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useI18n } from "@/application/i18n/I18nContext";
import { useMission, useMissionStamps } from "@/application/controllers/useMissions";
import { helpLocaleOf, helpText, type Help, type HelpLocale } from "@/domain/models/exercise";
import { checkMission, type CheckResult, type Mission } from "@/domain/models/missions";
import { seededRandom, shuffle } from "@/domain/models/random";
import { missions } from "@/infrastructure/data/missions";
import { motivationCopy, type MotivationCopy } from "@/infrastructure/i18n/motivation-copy";
import { celebrate } from "@/shared/effects/celebrate";
import { syncApiBase } from "@/infrastructure/sync/sync-config";
import { AppIcon } from "@/shared/ui/AppIcon";
import { PageEmblem } from "@/shared/ui/PageEmblem";

type Copy = MotivationCopy["missions"];
// Story 63: the AI tutor, after a first check, in builds with an account API (the checks already ask the offline questions).
const SocraticTutorPanel = lazy(() => import("@/shared/ui/SocraticTutorPanel").then((module) => ({ default: module.SocraticTutorPanel })));
const NO_STEPS: never[] = [];
const panel = "ui-panel gap-3 p-[clamp(14px,3vw,22px)] text-left";
const button = "ui-btn inline-flex items-center gap-2 px-4";
const dateFormat = (locale: string, iso: string) => new Intl.DateTimeFormat({ es: "es-ES", en: "en-GB", ko: "ko-KR" }[locale], { dateStyle: "medium" }).format(new Date(iso));

/** Help text in the interface language, marked with the language it falls back to. */
function HelpText({ help, locale, as: Tag = "span", className }: { help: Help; locale: HelpLocale; as?: "span" | "p" | "strong"; className?: string }) {
  return <Tag className={className} lang={helpLocaleOf(help, locale) ?? undefined}>{helpText(help, locale)}</Tag>;
}

/** A stable seed per mission and question: the right option is first in the data, never on screen. */
const seedOf = (text: string) => [...text].reduce((hash, char) => Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0, 2166136261);

/**
 * Real-use missions (Phase 10.6): the list, or one mission when the route names it. A mission is
 * stamped only when its deterministic checks pass; failed checks get a guiding question.
 */
export function MissionsPage() {
  const { missionId } = useParams();
  const { locale } = useI18n();
  const copy = motivationCopy[locale].missions;
  const help = locale as HelpLocale;
  const mission = missionId ? missions.find((candidate) => candidate.id === missionId) : undefined;

  return (
    <div className="page page--missions">
      <header className="page-header">
        <PageEmblem icon="study" />
        <span className="eyebrow">{copy.kicker}</span>
        <h1>{mission ? helpText(mission.title, help) : copy.title}</h1>
        {!mission && <p>{copy.intro}</p>}
      </header>
      {missionId && <p className="m-0 mb-3"><Link className="font-extrabold" to="/study/missions"><AppIcon name="arrow-left" className="app-icon--glyph" /> {copy.back}</Link></p>}
      {missionId && !mission && <p role="status">{copy.notFound}</p>}
      {mission ? <MissionView key={mission.id} mission={mission} copy={copy} locale={help} /> : !missionId && <MissionList copy={copy} locale={help} />}
    </div>
  );
}

function MissionList({ copy, locale }: { copy: Copy; locale: HelpLocale }) {
  const stamps = useMissionStamps();
  const stamped = missions.filter((mission) => stamps[mission.id]).length;
  const next = missions.find((mission) => !stamps[mission.id]);
  return (
    <div className="grid gap-4">
      <p className="m-0 flex flex-wrap items-center gap-3">
        {next && <Link className={`${button} border-ink bg-accent text-ink no-underline max-[359px]:max-w-[calc(100%-64px)]`} to={`/study/missions/${next.id}`}>{copy.nextShort}<span className="sr-only">: {helpText(next.title, locale)}</span><span aria-hidden="true"><AppIcon name="arrow-right" className="app-icon--glyph" /></span></Link>}
        <span className="count-pill">{copy.count(stamped, missions.length)}</span>
      </p>
      {(["en", "ko"] as const).map((language) => (
        <section key={language} className={panel} aria-labelledby={`missions-${language}`}>
          <h2 id={`missions-${language}`} className="m-0 text-xl">{copy.languages[language]}</h2>
          <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
            {missions.filter((mission) => mission.language === language).map((mission) => {
              const stamp = stamps[mission.id];
              return (
                <li key={mission.id} data-mission={mission.id} data-stamped={Boolean(stamp)}>
                  <Link className={`grid h-full gap-1 rounded-2xl border-2 p-3 text-fg no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-current ${stamp ? "border-ink bg-cream" : "border-edge bg-paper"}`} to={`/study/missions/${mission.id}`}>
                    <small className="text-xs font-extrabold uppercase tracking-wider">{copy.kinds[mission.kind]}</small>
                    <HelpText as="strong" className="text-lg leading-tight" help={mission.title} locale={locale} />
                    <span className="text-sm">{stamp ? <><AppIcon name="check" className="app-icon--glyph" /> {copy.stamped(dateFormat(locale, stamp))}</> : copy.pending}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

function MissionView({ mission, copy, locale }: { mission: Mission; copy: Copy; locale: HelpLocale }) {
  const { draft, setDraft, stamp, complete } = useMission(mission);
  const [answers, setAnswers] = useState<(number | null)[]>(() => mission.questions?.map(() => null) ?? []);
  const [result, setResult] = useState<ReturnType<typeof checkMission> | null>(null);
  const [completedNow, setCompletedNow] = useState(false);
  const id = useId();
  const orders = useMemo(() => (mission.questions ?? []).map((question, index) => shuffle(question.options.map((_, option) => option), seededRandom(seedOf(`${mission.id}:${index}`)))), [mission]);

  const run = () => {
    const next = checkMission(mission, draft, answers);
    setResult(next);
    if (next.complete && complete()) {
      setCompletedNow(true);
      void celebrate("sticker", locale);
    }
  };

  const lengthCheck = mission.checks.find((check) => check.id === "length");
  const hint = (entry: CheckResult) => {
    if (entry.id === "length") return copy.hints[entry.length?.short ? "lengthShort" : "lengthLong"];
    const own = mission.hints?.[entry.id];
    return own ? helpText(own, locale) : copy.hints[entry.id];
  };
  const detail = (entry: CheckResult) => {
    if (entry.length && lengthCheck?.id === "length") return copy.lengthValue(entry.length.value, entry.length.unit, lengthCheck.min, lengthCheck.max);
    if (entry.chunks) return copy.chunksValue(entry.chunks.used, entry.chunks.needed);
    return null;
  };

  return (
    <div className="grid gap-4" data-mission-view={mission.id}>
      <section className={panel} aria-labelledby={`${id}-brief`}>
        <span id={`${id}-brief`} className="eyebrow">{copy.kinds[mission.kind]} · {copy.languages[mission.language]}</span>
        <HelpText as="p" className="m-0 leading-relaxed" help={mission.brief} locale={locale} />
        {stamp && <p className="m-0 font-extrabold" role={completedNow ? "status" : undefined}><AppIcon name="check" className="app-icon--glyph" /> {completedNow ? copy.complete : copy.stamped(dateFormat(locale, stamp))}</p>}
      </section>

      {mission.scene && (
        <figure className={`${panel} m-0`}>
          <img className="h-auto w-full rounded-2xl" src={`${import.meta.env.BASE_URL}illustrations/storybook/${mission.scene}.svg`} width={640} height={400} loading="lazy" decoding="async"
            alt={mission.sceneAlt ? helpText(mission.sceneAlt, locale) : ""} />
          <figcaption className="text-sm font-bold">{copy.scene}</figcaption>
        </figure>
      )}

      {mission.notice && (
        <section className={panel} aria-labelledby={`${id}-notice`}>
          <h2 id={`${id}-notice`} className="m-0 text-xl">{copy.read}</h2>
          <blockquote className="m-0 whitespace-pre-line rounded-2xl border-2 border-dashed border-edge p-3 leading-relaxed" lang={mission.language}>{mission.notice}</blockquote>
          <h3 className="m-0 text-base">{copy.questions}</h3>
          {(mission.questions ?? []).map((question, index) => (
            <fieldset key={index} className="m-0 grid gap-2 border-0 p-0">
              <legend className="mb-1 font-bold"><HelpText help={question.prompt} locale={locale} /></legend>
              <div className="flex flex-wrap gap-2">
                {orders[index]!.map((option) => (
                  <label key={option} className={`ui-chip font-bold ${answers[index] === option ? "border-ink bg-accent text-ink" : "border-edge bg-paper text-fg"}`} lang={mission.language}>
                    <input className="sr-only" type="radio" name={`${id}-q${index}`} checked={answers[index] === option} onChange={() => setAnswers((current) => current.map((value, at) => (at === index ? option : value)))} />
                    {question.options[option]}
                  </label>
                ))}
              </div>
              {result && answers[index] !== question.answer && <HelpText as="p" className="m-0 text-sm" help={question.hint} locale={locale} />}
            </fieldset>
          ))}
        </section>
      )}

      <section className={panel} aria-labelledby={`${id}-write`}>
        <label id={`${id}-write`} htmlFor={`${id}-text`} className="text-xl font-extrabold">{copy.write}</label>
        <textarea id={`${id}-text`} className="ui-field min-h-48 w-full py-2 leading-relaxed" lang={mission.language} spellCheck={false} autoCapitalize="sentences"
          value={draft} onChange={(event) => setDraft(event.target.value)} />
        <small>{copy.draftNote}</small>
        <button type="button" className={`${button} w-fit border-ink bg-accent text-ink`} onClick={run} disabled={!draft.trim()}>{copy.check}</button>
        {result && (
          <div className="grid gap-2" role="status" aria-live="polite">
            <strong>{copy.results}</strong>
            <ul className="m-0 grid list-none gap-2 p-0">
              {result.results.map((entry) => (
                <li key={entry.id} className={`grid gap-0.5 rounded-2xl border-2 p-2.5 ${entry.passed ? "border-edge" : "border-dashed border-ink"}`} data-check={entry.id} data-passed={entry.passed}>
                  <span className="font-bold">{entry.passed ? <AppIcon name="check" className="app-icon--glyph" /> : <AppIcon name="sparkle" className="app-icon--glyph" />} {copy.checks[entry.id]}: {entry.passed ? copy.passed : copy.failed}{detail(entry) ? ` · ${detail(entry)}` : ""}</span>
                  {!entry.passed && <span className="text-sm">{hint(entry)}</span>}
                </li>
              ))}
            </ul>
          </div>
        )}
        {syncApiBase && result && !result.complete && draft.trim() && (
          <Suspense fallback={null}>
            <SocraticTutorPanel mode="writing" language={mission.language} task={helpText(mission.brief, locale)} draft={draft} steps={NO_STEPS} />
          </Suspense>
        )}
        {(result || stamp) && (
          <details className="rounded-2xl border-2 border-edge p-3">
            <summary className="cursor-pointer font-extrabold">{copy.model}</summary>
            <p className="mb-1 whitespace-pre-line leading-relaxed" lang={mission.language}>{mission.model}</p>
            <small>{copy.modelNote}</small>
          </details>
        )}
      </section>
    </div>
  );
}
