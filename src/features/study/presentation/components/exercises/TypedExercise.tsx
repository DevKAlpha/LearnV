import { useRef, useState, type KeyboardEvent } from "react";
import { missingChunks } from "@/domain/models/answer-check";
import { eraseJamo, typeJamo } from "@/domain/models/hangul";
import { LearningAudioPlayer } from "../LearningAudioPlayer";
import { HangulKeyboard } from "../HangulKeyboard";
import { SceneArt, sceneNames, type SceneName } from "@/shared/ui/SceneArt";
import type { ExerciseProps } from "./exercise-props";

const field = "w-full rounded-2xl border-2 border-edge bg-paper p-3 text-lg text-fg";

/** Enter checks, except while an IME is still composing a syllable (Korean, Japanese…). */
export function submitOnEnter(event: KeyboardEvent<HTMLElement>, onSubmit: () => void) {
  if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing || event.keyCode === 229) return;
  event.preventDefault();
  onSubmit();
}

/**
 * Typed answers: cloze, transformation, translation, dictation, and the longer describe and
 * produce items. No spellcheck or autocorrect (they would answer for the learner); Korean items
 * offer an on-screen 2-set keyboard.
 */
export function TypedExercise({ record, draft, onDraft, onSubmit, locked, copy, stageId, labelId, onTranscript }: ExerciseProps) {
  const { item } = record;
  const [keyboard, setKeyboard] = useState(false);
  const input = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  if (item.kind !== "cloze" && item.kind !== "transform" && item.kind !== "translate" && item.kind !== "dictation" && item.kind !== "describe" && item.kind !== "produce") return null;
  const text = draft?.kind === "text" ? draft.text : "";
  const set = (value: string) => onDraft({ kind: "text", text: value });
  const long = item.kind === "describe" || item.kind === "produce";
  const chunks = item.kind === "describe" ? item.chunks : item.kind === "produce" ? item.chunks ?? [] : [];
  const missing = chunks.length && text ? missingChunks(text, chunks, item.language) : [];
  const audio = item.kind === "describe" || item.kind === "produce" ? undefined : item.audio;
  const source = item.kind === "describe" || item.kind === "produce" ? undefined : item.source;
  const words = text.trim() ? text.trim().split(/\s+/u).length : 0;
  const shared = {
    ref: input,
    lang: item.language,
    value: text,
    readOnly: locked,
    spellCheck: false,
    autoCapitalize: "off",
    autoCorrect: "off",
    autoComplete: "off",
    "aria-labelledby": labelId,
    className: field,
    onChange: (event: { target: { value: string } }) => set(event.target.value),
  } as const;
  const type = (change: (value: string) => string) => { set(change(text)); input.current?.focus(); };
  return (
    <div className="grid gap-3">
      {source && <blockquote className="question-passage" lang={item.kind === "translate" ? undefined : item.language}>{source}</blockquote>}
      {audio && <LearningAudioPlayer key={item.id} text={audio} language={item.language} stageId={stageId} questionId={item.id} label={copy.listen} onTranscript={onTranscript} />}
      {item.kind === "describe" && (sceneNames as readonly string[]).includes(item.scene) && <SceneArt scene={item.scene as SceneName} className="max-h-64 w-auto justify-self-center" />}
      {item.kind === "describe" && <p className="m-0 font-bold">{copy.describeHelp}</p>}
      {chunks.length > 0 && (
        <p className="m-0" aria-live="polite">
          <strong>{missing.length && text ? copy.missingChunks : copy.useChunks}:</strong>{" "}
          <span lang={item.language}>{(missing.length && text ? missing : chunks).join(" · ")}</span>
        </p>
      )}
      <label className="grid gap-1.5">
        <span className="text-sm font-bold">{copy.answer}</span>
        {long
          ? <textarea {...shared} rows={4} />
          : <input {...shared} type="text" onKeyDown={(event) => submitOnEnter(event, onSubmit)} />}
      </label>
      {long && <small>{copy.words(words)}</small>}
      {item.language === "ko" && !locked && (
        <div className="grid gap-2">
          <button type="button" className="ui-btn w-fit border-edge bg-cream px-4 py-2 text-sm text-fg" aria-pressed={keyboard} onClick={() => setKeyboard((value) => !value)}>{copy.keyboard}</button>
          {keyboard && (
            <HangulKeyboard
              onKey={(jamo) => type((value) => typeJamo(value, jamo))}
              onErase={() => type(eraseJamo)}
              onSpace={() => type((value) => `${value} `)}
              labels={{ group: copy.keyboard, erase: copy.keyboardErase, space: copy.keyboardSpace, shift: copy.keyboardShift }}
            />
          )}
        </div>
      )}
    </div>
  );
}
