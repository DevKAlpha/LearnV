import type { Locale } from "@/domain/models/i18n";
import type { WhenChip, WhereChip } from "@/domain/models/study-plan";

/**
 * The implementation intention, "when ___, at ___" (Phase 10.6). Small and separate: Home's plan
 * card and the reminder notification both read it, and neither may grow the startup bundle.
 */
export type IntentionCopy = {
  title: string;
  prompt: string;
  edit: string;
  choose: string;
  when: string;
  where: string;
  clear: string;
  /** Sentence-start forms, so that the full sentence reads naturally. */
  whenChips: Record<WhenChip, string>;
  whereChips: Record<WhereChip, string>;
  sentence: (when: string, where: string, minutes: number) => string;
  /** The reminder notification when an intention is set. */
  reminder: (when: string, where: string, minutes: number) => string;
};

export const intentionCopy: Record<Locale, IntentionCopy> = {
  es: {
    title: "Tu intención",
    prompt: "Decide cuándo y dónde practicas: con un momento y un lugar fijos es más fácil empezar.",
    edit: "Cambiar",
    choose: "Elegir cuándo y dónde",
    when: "Cuándo",
    where: "Dónde",
    clear: "Quitar la intención",
    whenChips: { morning: "Al levantarme", commute: "De camino", lunch: "Al mediodía", "after-class": "Al salir de clase", evening: "Por la tarde", "before-bed": "Antes de dormir" },
    whereChips: { home: "en casa", library: "en la biblioteca", transport: "en el transporte", campus: "en el campus", cafe: "en una cafetería", work: "en el trabajo" },
    sentence: (when, where, minutes) => `${when}, ${where}: ${minutes} minutos de práctica.`,
    reminder: (when, where, minutes) => `${when}, ${where}: tu ciclo de ${minutes} minutos te espera.`,
  },
  en: {
    title: "Your intention",
    prompt: "Decide when and where you practise: a fixed moment and place make it easier to start.",
    edit: "Change",
    choose: "Choose when and where",
    when: "When",
    where: "Where",
    clear: "Clear the intention",
    whenChips: { morning: "When I get up", commute: "On my way", lunch: "At lunchtime", "after-class": "After class", evening: "In the evening", "before-bed": "Before bed" },
    whereChips: { home: "at home", library: "in the library", transport: "on public transport", campus: "on campus", cafe: "in a café", work: "at work" },
    sentence: (when, where, minutes) => `${when}, ${where}: ${minutes} minutes of practice.`,
    reminder: (when, where, minutes) => `${when}, ${where}: your ${minutes}-minute cycle is waiting.`,
  },
  ko: {
    title: "나의 실천 계획",
    prompt: "언제, 어디에서 공부할지 정하세요. 시간과 장소가 정해져 있으면 시작하기 쉽습니다.",
    edit: "바꾸기",
    choose: "언제, 어디에서 정하기",
    when: "언제",
    where: "어디에서",
    clear: "계획 지우기",
    whenChips: { morning: "일어나면", commute: "이동할 때", lunch: "점심시간에", "after-class": "수업이 끝나면", evening: "저녁에", "before-bed": "자기 전에" },
    whereChips: { home: "집에서", library: "도서관에서", transport: "대중교통에서", campus: "캠퍼스에서", cafe: "카페에서", work: "회사에서" },
    sentence: (when, where, minutes) => `${when} ${where} ${minutes}분 연습합니다.`,
    reminder: (when, where, minutes) => `${when} ${where} ${minutes}분 학습을 시작해 보세요.`,
  },
};
