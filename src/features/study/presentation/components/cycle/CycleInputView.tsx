import { useI18n } from "@/application/i18n/I18nContext";
import type { InputKind } from "@/domain/models/cycle";
import { helpText } from "@/domain/models/exercise";
import type { TestLanguage, TestStage } from "@/domain/models/language-test";
import type { CycleCopy } from "@/infrastructure/i18n/cycle-copy";
import { learningVoiceCopy } from "@/infrastructure/i18n/learning-voice-copy";
import { AppIcon } from "@/shared/ui/AppIcon";
import { LiteYouTube } from "@/shared/ui/LiteYouTube";
import { LearningAudioPlayer } from "../LearningAudioPlayer";
import { ScriptListeningPractice } from "../ScriptListeningPractice";

type Props = {
  stage: TestStage;
  language: TestLanguage;
  kind: InputKind;
  copy: CycleCopy;
  onPlayed: () => void;
  onTranscript: () => void;
};

/** Input before the items: the stage video, its audio script, or an authored text or audio. */
export function CycleInputView({ stage, language, kind, copy, onPlayed, onTranscript }: Props) {
  const { copy: app, locale } = useI18n();
  const media = stage.media;
  const mediaCard = media && (
    <article className="listening-media-card">
      <div className="listening-media-card__frame">
        <LiteYouTube priority={kind === "media"} videoId={media.videoId} title={media.title} startSeconds={media.startSeconds} endSeconds={media.endSeconds} />
      </div>
      <div className="listening-media-card__body">
        <div className="listening-media-card__badges">
          <span>{media.kind === "story" ? app.tests.videoStory : app.tests.videoSong}</span>
          <span>{media.variety}</span>
        </div>
        <strong>{media.title}</strong>
        <p>{media.creator}</p>
        <a href={media.sourceUrl} target="_blank" rel="noreferrer">{app.tests.openYoutube} <AppIcon name="external" className="app-icon--glyph" /></a>
        <small>{copy.excerpt(media.excerptMinutes ?? 3)}</small>
        <small>{learningVoiceCopy[locale].external}</small>
      </div>
    </article>
  );
  return (
    <section className="question-stage production-stage cycle-input" aria-labelledby="cycle-input-title">
      <div className="question-meta"><span>{copy.planKicker}</span><span>{stage.focus}</span></div>
      <span className="production-mode-icon production-mode-icon--listening" aria-hidden="true"><AppIcon name={kind === "authored" && !stage.input?.audio ? "book-open" : "listening"} /></span>
      <h1 id="cycle-input-title">{copy.inputTitle[kind]}</h1>
      <p className="production-instructions">{kind === "media" ? copy.inputMedia : kind === "script" || stage.input?.audio ? copy.inputScript : ""}</p>
      {kind === "authored" && stage.input?.source
        ? <p className="production-context">{helpText(stage.input.source, locale)}</p>
        : <blockquote className="question-passage production-context" lang={language}>{stage.productionTask.prompt}</blockquote>}
      {kind === "media" && mediaCard}
      {kind === "script" && stage.productionTask.listeningScript && (
        <ScriptListeningPractice script={stage.productionTask.listeningScript} language={language} stageId={stage.id} onCompleted={onPlayed} onTranscript={onTranscript} />
      )}
      {kind === "authored" && stage.input?.text && <blockquote className="question-passage" lang={language}>{stage.input.text}</blockquote>}
      {kind === "authored" && stage.input?.audio && (
        <LearningAudioPlayer text={stage.input.audio} language={language} stageId={stage.id} label={copy.inputReplay} onCompleted={onPlayed} onTranscript={onTranscript} />
      )}
      {kind !== "media" && mediaCard && (
        <details className="cycle-extensive">
          <summary>{copy.extensiveTitle}</summary>
          <p>{copy.extensiveHint}</p>
          {mediaCard}
        </details>
      )}
    </section>
  );
}
