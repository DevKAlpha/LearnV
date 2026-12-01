import { useCallback, useState } from "react";
import { MAX_TUTOR_REPLIES, MAX_TUTOR_TURN_CHARS, type TutorFocus, type TutorMode, type TutorRequest } from "@learnv/schemas/feedback-api";
import type { LadderFocus } from "@/domain/models/socratic-writing";
import type { Locale } from "@/domain/models/i18n";
import { forgetAccount, syncApi } from "@/application/sync/sync-runner";
import { SyncApiError } from "@/infrastructure/sync/sync-api-client";

/** The app's ladder focus in the tutor API's words (what the weak point is about). */
const FOCUS: Record<LadderFocus, TutorFocus> = {
  length: "length", register: "register", grammar: "grammar", data: "task", overview: "task", position: "task",
  conclusion: "organisation", paragraphs: "organisation", connectors: "connectors", sentences: "grammar",
  repetition: "vocabulary", variety: "vocabulary", chunks: "vocabulary",
  keywords: "content", fillers: "fluency", pace: "fluency", reflection: "reflection",
};
export const tutorFocusOf = (focus: LadderFocus): TutorFocus => FOCUS[focus];

export type TutorEntry = { role: "tutor" | "learner"; text: string; focus?: TutorFocus; quote?: string };
export type TutorContext = { mode: TutorMode; language: "en" | "ko"; task: string; draft: string; focus: TutorFocus[]; locale: Locale };

const codeOf = (error: unknown) => error instanceof SyncApiError
  ? (error.status === 401 ? "signed-out" : error.status === 0 ? "offline" : error.code)
  : "unknown";

/**
 * A dialogue with the AI tutor (story 63). It lives only in this component's state: nothing is
 * stored on the device or by LearnV. Any failure ends it and the screen keeps the offline ladder.
 */
export function useSocraticTutor() {
  const [dialogue, setDialogue] = useState<TutorEntry[]>([]);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [quota, setQuota] = useState<{ used: number; limit: number } | null>(null);
  const replies = dialogue.filter((entry) => entry.role === "learner").length;

  const ask = useCallback(async (context: TutorContext, entries: TutorEntry[]) => {
    setBusy(true);
    setFailed(null);
    const request: TutorRequest = {
      ...context,
      task: context.task.trim(),
      draft: context.draft.trim(),
      focus: [...new Set(context.focus)].slice(0, 4),
      dialogue: entries.map(({ role, text }) => ({ role, text })),
    };
    try {
      const { turn, quota: next } = await syncApi().tutorTurn(request);
      setDialogue([...entries, { role: "tutor", text: turn.question, focus: turn.focus, ...(turn.quote ? { quote: turn.quote } : {}) }]);
      setDone(turn.done);
      setQuota(next);
    } catch (reason) {
      const code = codeOf(reason);
      setFailed(code);
      if (code === "signed-out") await forgetAccount();
    } finally {
      setBusy(false);
    }
  }, []);

  const start = useCallback((context: TutorContext) => {
    setDialogue([]);
    setDone(false);
    return ask(context, []);
  }, [ask]);

  const reply = useCallback((context: TutorContext, text: string) => {
    const answer = text.trim().slice(0, MAX_TUTOR_TURN_CHARS);
    if (!answer || done || replies >= MAX_TUTOR_REPLIES) return Promise.resolve();
    return ask(context, [...dialogue, { role: "learner", text: answer }]);
  }, [ask, dialogue, done, replies]);

  return { dialogue, busy, failed, done, quota, replies, maxReplies: MAX_TUTOR_REPLIES, start, reply };
}
