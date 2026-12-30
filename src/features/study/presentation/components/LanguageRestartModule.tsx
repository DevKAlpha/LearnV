import { useEffect, useId, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useI18n } from "@/application/i18n/I18nContext";
import type { Locale } from "@/domain/models/i18n";
import type { TestLanguage } from "@/domain/models/language-test";
import { restartAnswerIsCorrect } from "@/domain/models/learning-restart";
import { restartLessons, restartTargetId } from "@/infrastructure/data/learning-restart-lessons";
import { getLanguageStageMetadata } from "@/infrastructure/data/language-path-summary";
import { readRestartHelpLocale, readRestartProgress, restartStorageKey, saveRestartHelpLocale, saveRestartLesson } from "@/infrastructure/data/learning-restart-progress";
import { learningRestartCopy } from "@/infrastructure/i18n/learning-restart-copy";
import { SceneArt } from "@/shared/ui/SceneArt";
import { RestartToolCard } from "./RestartToolCard";
import "@/styles/learning-restart.css";
import { AppIcon } from "@/shared/ui/AppIcon";

/** Keyed by language in the parent: a language switch never reuses another draft. */
export function LanguageRestartModule({ language }: { language: TestLanguage }) {
  const { baseLocale, locale } = useI18n();
  const [helpLocale, setHelpLocale] = useState<Locale>(() => readRestartHelpLocale(language, baseLocale ?? locale));
  const copy = learningRestartCopy[helpLocale];
  const lessons = restartLessons[language];
  const [searchParams] = useSearchParams();
  const requested = lessons.findIndex((item) => item.id === searchParams.get("intro"));
  const [completed, setCompleted] = useState(() => readRestartProgress(language));
  const [open, setOpen] = useState(requested >= 0);
  const [active, setActive] = useState(() => requested >= 0 ? requested : Math.max(0, lessons.findIndex((lesson) => !completed.includes(lesson.id))));
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [saved, setSaved] = useState(true);
  const [helpSaved, setHelpSaved] = useState(true);
  const heading = useRef<HTMLHeadingElement>(null);
  const methodHeading = useRef<HTMLHeadingElement>(null);
  const opening = useRef(false);
  const focusLesson = useRef(requested >= 0);
  const id = useId();
  const lesson = lessons[active];
  const help = lesson.help[helpLocale];
  const correct = checked && restartAnswerIsCorrect(lesson.correctIndex, selected);
  const complete = completed.length === lessons.length;
  const targetId = restartTargetId(language, lesson);
  const passScore = getLanguageStageMetadata(language, targetId)!.passScore;

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === null || event.key === restartStorageKey(language)) setCompleted(readRestartProgress(language));
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [language]);
  useEffect(() => {
    if (open && focusLesson.current) {
      (opening.current ? methodHeading.current : heading.current)?.focus();
      opening.current = false; focusLesson.current = false;
    }
  }, [open, active]);

  const chooseLesson = (index: number) => {
    if (index === active) heading.current?.focus();
    setActive(index); setSelected(null); setChecked(false); focusLesson.current = true;
  };
  const check = () => {
    if (selected === null) return;
    setChecked(true);
    if (restartAnswerIsCorrect(lesson.correctIndex, selected)) {
      const result = saveRestartLesson(language, lesson.id, completed);
      setCompleted(result.progress); setSaved(result.saved);
    }
  };

  return <section className={`learning-restart learning-restart--${language}${open ? " is-open" : ""}`} lang={helpLocale} aria-labelledby={`${id}-title`}>
    <div className="learning-restart__cover">
      <div>
        <span className="eyebrow">{copy.kicker}</span>
        <span className="learning-restart__level">{copy.level[language]}</span>
      </div>
      {/* The cover art is the language page's largest paint on phones: fetch it first, not lazily (2026-12-29). */}
      <div className="learning-restart__art"><SceneArt scene={language === "en" ? "reader" : "seoul"} eager /></div>
    </div>
    <h2 id={`${id}-title`}>{copy.title[language]}</h2>
    <p className="learning-restart__intro">{copy.intro}</p>
    <p className="learning-restart__scope">{copy.prerequisite[language]}</p>
    <span className="learning-restart__progress"><progress max={lessons.length} value={completed.length} aria-label={copy.completed} /><b>{completed.length}/{lessons.length}</b><small>{copy.completed}</small></span>
    <div className="learning-restart__toolbar">
      <label>{copy.help}<select value={helpLocale} onChange={(event) => { const next = event.target.value as Locale; setHelpLocale(next); setHelpSaved(saveRestartHelpLocale(language, next)); }}>
        <option value="es">Español</option><option value="en">English</option><option value="ko">한국어</option>
      </select></label>
      <button className="learning-restart__action" type="button" aria-expanded={open} aria-controls={`${id}-body`} onClick={() => { opening.current = !open; focusLesson.current = !open; setOpen(!open); }}>
        {open ? copy.close : complete ? copy.review : completed.length ? copy.resume : copy.start}<span aria-hidden="true">{open ? "−" : <AppIcon name="arrow-right" className="app-icon--glyph" />}</span>
      </button>
    </div>
    {!helpSaved && <p className="learning-restart__scope" role="status">{copy.helpUnsaved}</p>}
    <div id={`${id}-body`} className="learning-restart__body" hidden={!open}>
    {open && <>
      <p className="learning-restart__scope">{copy.scope}</p>
      <aside className="learning-restart__method" aria-labelledby={`${id}-method`}>
        <h3 id={`${id}-method`} ref={methodHeading} tabIndex={-1}>{copy.how}</h3>
        <ol>{copy.method.map((step) => <li key={step}>{step.replace("{score}", String(passScore))}</li>)}</ol>
      </aside>
      <nav className="learning-restart__lessons" aria-label={copy.lesson}>
        {lessons.map((item, index) => <button type="button" key={item.id} aria-current={active === index ? "step" : undefined} onClick={() => chooseLesson(index)}>
          <b>{completed.includes(item.id) ? <AppIcon name="check" className="app-icon--glyph" /> : `0${index + 1}`}</b><span>{item.help[helpLocale].title}</span>
        </button>)}
      </nav>
      <div className="learning-restart__exercise">
        <span className="eyebrow">{copy.lesson} {active + 1}/{lessons.length}</span>
        <h3 ref={heading} tabIndex={-1}>{help.title}</h3>
        <p>{help.lesson}</p>
        <p className="learning-restart__connection"><strong>{copy.usedIn}: </strong><span lang={language}>{lesson.targetTitle}</span></p>
        <RestartToolCard lesson={lesson} locale={helpLocale} language={language} />
        <figure><figcaption>{copy.example}</figcaption><blockquote lang={language}>{lesson.example}</blockquote></figure>
        <fieldset key={lesson.id}><legend>{help.question}</legend>
          {lesson.options.map((option, index) => <label key={option} className={selected === index ? "is-selected" : ""}>
            <input type="radio" name={`${id}-answer`} checked={selected === index} onChange={() => { setSelected(index); setChecked(false); }} />
            <span lang={language}>{option}</span>
          </label>)}
        </fieldset>
        <button className="learning-restart__action" type="button" disabled={selected === null} onClick={check}>{copy.check}</button>
        {selected === null && <p className="learning-restart__scope">{copy.choose}</p>}
        <div role="status" aria-live="polite" aria-atomic="true">
          {checked && <div className={`learning-restart__feedback${correct ? " is-correct" : ""}`}>
            <strong>{correct ? copy.correct : copy.retry}</strong>
            <p>{help.feedback}</p>
            {correct && <><h4>{copy.apply}</h4><p>{help.transfer}</p><Link className="learning-restart__action" to={`/tests/${language}/${targetId}`}>{copy.applyNow}<span aria-hidden="true"><AppIcon name="arrow-right" className="app-icon--glyph" /></span></Link></>}
          </div>}
        </div>
        {correct && active < lessons.length - 1 && <button className="learning-restart__action" type="button" onClick={() => chooseLesson(active + 1)}>{copy.next}<span aria-hidden="true"><AppIcon name="arrow-right" className="app-icon--glyph" /></span></button>}
      </div>
      {complete && <div className="learning-restart__finish"><h3>{copy.done}</h3><p>{copy.doneText}</p><Link className="learning-restart__action" to={`/tests/${language}`}>{copy.path}<span aria-hidden="true"><AppIcon name="arrow-right" className="app-icon--glyph" /></span></Link></div>}
      <p className="learning-restart__scope" role={saved ? undefined : "status"}>{saved ? copy.saved : copy.unsaved}</p>
    </>}
    </div>
  </section>;
}
