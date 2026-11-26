import { useMemo } from "react";
import { useI18n } from "@/application/i18n/I18nContext";
import { missingChunks } from "@/domain/models/answer-check";
import type { ApplyStep } from "@/domain/models/cycle";
import type { TestLanguage, TestStage } from "@/domain/models/language-test";
import { analyzeWriting } from "@/domain/models/writing-feedback";
import type { CycleCopy } from "@/infrastructure/i18n/cycle-copy";
import { learningVoiceCopy } from "@/infrastructure/i18n/learning-voice-copy";
import { AppIcon } from "@/shared/ui/AppIcon";
import { LearningAudioPlayer } from "../LearningAudioPlayer";
import { SpeechCheck } from "../SpeechCheck";
import { WritingFeedbackPanel } from "../WritingFeedbackPanel";
import type { StageRecording } from "./useStageRecording";

type Props = {
  stage: TestStage;
  language: TestLanguage;
  apply: ApplyStep;
  retake: boolean;
  copy: CycleCopy;
  text: string;
  onText: (text: string) => void;
  spokenModel: string;
  recording: StageRecording;
  speech: { share: number | null; said: number; total: number } | null;
  onSpeech: (said: number, total: number) => void;
  listenedBack: boolean;
  onListenedBack: (value: boolean) => void;
  transcriptUsed: boolean;
  onSkip: () => void;
};

/** The apply step: a short or full production whose evidence the app checks (see applyEvidence). */
export function CycleApplyView(props: Props) {
  const { stage, language, apply, retake, copy, text, onText, spokenModel, recording, speech, onSpeech, listenedBack, onListenedBack, transcriptUsed, onSkip } = props;
  const { copy: app, locale } = useI18n();
  const { task, scope } = apply;
  const speaking = task.mode === "speaking";
  const kind = speaking ? "speaking" : scope;
  const unit = language === "en" && task.minimumWords ? "words" : "characters";
  const minimum = (unit === "words" ? task.minimumWords : task.minimumCharacters) ?? 0;
  const maximum = unit === "words" ? task.maximumWords : task.maximumCharacters;
  const words = text.trim() ? text.trim().split(/\s+/u).length : 0;
  const missing = task.chunks?.length ? missingChunks(text, task.chunks, language) : [];
  const analysis = useMemo(() => (!speaking && scope === "full" && text.trim().length >= 40
    ? analyzeWriting(text, { language, minimum, maximum })
    : null), [speaking, scope, text, language, minimum, maximum]);

  return (
    <section className="question-stage production-stage cycle-apply" aria-labelledby="cycle-apply-title">
      <div className="question-meta"><span>{copy.applyKicker}</span><span>{speaking ? app.tests.pronunciation : app.tests.writing}</span></div>
      <span className={`production-mode-icon production-mode-icon--${speaking ? "speaking" : "writing"}`} aria-hidden="true"><AppIcon name={speaking ? "speaking" : "writing"} /></span>
      <h1 id="cycle-apply-title">{copy.applyTitle[kind]}</h1>
      <p className="production-instructions">{copy.applyHint[kind]}</p>
      <blockquote className="question-passage production-context" lang={language}>{task.prompt}{task.context ? <><br /><br />{task.context}</> : null}</blockquote>
      {retake && scope === "full" && task.retakeInstruction && <p className="production-retake-instruction"><strong>{copy.retakeConstraint}:</strong> <span lang={language}>{task.retakeInstruction}</span></p>}
      {transcriptUsed && <p role="status">{copy.transcriptUsed}</p>}

      {speaking ? (
        <div className="speaking-recorder">
          <LearningAudioPlayer text={spokenModel} language={language} stageId={stage.id} label={learningVoiceCopy[locale].model} disabled={recording.recording || recording.pending} />
          <div className={recording.recording ? "recording-status recording-status--active" : "recording-status"}>
            <span aria-hidden="true" />
            <strong>{recording.recording ? app.tests.recording : `${task.targetSeconds ?? 60}s`}</strong>
          </div>
          {recording.recording
            ? <button type="button" className="record-button record-button--stop" onClick={recording.stop}>{app.tests.stopRecording}</button>
            : <button type="button" className="record-button" disabled={recording.pending} onClick={() => { onListenedBack(false); void recording.start(); }}>{recording.pending ? learningVoiceCopy[locale].recordingPending : recording.url ? app.tests.recordAgain : app.tests.startRecording}</button>}
          {/* The learner's own recording: no caption track exists for it. */}
          {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
          {recording.url && <audio controls src={recording.url} aria-label={app.tests.playRecording} />}
          {recording.url && (
            <button type="button" className="ui-btn w-fit border-edge bg-paper px-4 py-2 text-sm text-fg" aria-pressed={listenedBack} onClick={() => onListenedBack(!listenedBack)}>{copy.listenedBack}</button>
          )}
          {recording.error && <p role="alert">{app.tests.microphoneUnavailable}</p>}
          {!recording.recording && !recording.pending && <SpeechCheck language={language} model={spokenModel} stageId={stage.id} onResult={(result) => onSpeech(result.saidKeywords.length, result.keywords.length)} />}
          {speech && speech.total > 0 && <p role="status">{(speech.share ?? 0) >= 0.5 ? copy.speechChecked(speech.said, speech.total) : copy.speechLow(speech.said, speech.total)}</p>}
          <button type="button" className="ui-btn w-fit border-edge bg-cream px-4 py-2 text-sm text-fg" onClick={onSkip}>{copy.skipRecording}</button>
        </div>
      ) : (
        <div className="writing-response">
          {task.chunks && task.chunks.length > 0 && (
            <p className="m-0" aria-live="polite">
              <strong>{missing.length && text.trim() ? copy.missingChunks : copy.useChunks}:</strong>{" "}
              <span lang={language}>{(missing.length && text.trim() ? missing : task.chunks).join(" · ")}</span>
            </p>
          )}
          <textarea value={text} lang={language} spellCheck={false} autoCapitalize="off" autoCorrect="off" placeholder={app.tests.writingPlaceholder}
            aria-labelledby="cycle-apply-title" aria-describedby="cycle-apply-count" onChange={(event) => onText(event.target.value)} />
          <div id="cycle-apply-count">
            <span>{unit === "words" ? copy.words(words) : `${text.trim().length} ${app.tests.characters}`}</span>
            <strong>{copy.range(minimum, maximum, unit)}</strong>
          </div>
          {analysis && <WritingFeedbackPanel analysis={analysis} minimum={minimum} maximum={maximum} />}
        </div>
      )}

      {task.checklist.length > 0 && (
        <aside className="production-checklist">
          <strong>{copy.criteria}</strong>
          <ul lang={language}>{task.checklist.map((item) => <li key={item}>{item}</li>)}</ul>
        </aside>
      )}
      <p className="production-privacy">{app.tests.productionNotice}</p>
    </section>
  );
}
