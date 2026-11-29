import type { Locale } from "@/domain/models/i18n";

/** The local "how you learn" panel (Phase 10.9). Lazy: only the study page's support drawer loads it. */
export type LearningInsightsCopy = {
  kicker: string;
  title: string;
  intro: string;
  lowEvidence: string;
  columns: { week: string; cycles: string; minutes: string; firstTry: string; hinted: string };
  none: string;
  /** Narrow screens fold the cycles and minutes columns under the week. */
  weekLine: (minutes: number, cycles: number) => string;
  hints: (now: number | null, before: number | null) => string;
  retention: (kept: number, total: number, share: number | null) => string;
  noRetention: string;
  calibration: (sure: number | null, unsure: number | null) => string;
  noCalibration: string;
  trustworthy: string;
  overconfident: string;
  underconfident: string;
  privacy: string;
};

export const learningInsightsCopy: Record<Locale, LearningInsightsCopy> = {
  es: {
    kicker: "Cómo aprendes",
    title: "Tu forma de aprender, en números",
    intro: "Sale de tus respuestas en los ciclos: aciertos a la primera, pistas, lo que recuerdas días después y lo bien que aciertas cuando dices «seguro».",
    lowEvidence: "Poca evidencia todavía: con más ciclos estos números se vuelven fiables.",
    columns: { week: "Semana del", cycles: "Ciclos", minutes: "Minutos", firstTry: "A la primera", hinted: "Con pista" },
    none: "—",
    weekLine: (minutes, cycles) => `${minutes} min · ${cycles} ${cycles === 1 ? "ciclo" : "ciclos"}`,
    hints: (now, before) => now === null ? "Esta semana aún no has respondido ítems." : `Pistas: las necesitaste en el ${now} % de tus respuestas esta semana${before === null ? "" : ` (semana anterior: ${before} %)`}.`,
    retention: (kept, total, share) => `Recuerdo a largo plazo: de ${total} conceptos repasados 6 días o más después, recordaste bien ${kept} (${share} %).`,
    noRetention: "Recuerdo a largo plazo: aún no has repasado ningún concepto 6 días o más después.",
    calibration: (sure, unsure) => `Cuando marcas «seguro», aciertas a la primera el ${sure ?? "—"} %; cuando marcas «dudando», el ${unsure ?? "—"} %.`,
    noCalibration: "Marca «seguro» o «dudando» antes de responder y aquí verás si tu seguridad acierta.",
    trustworthy: "Tu seguridad es una buena guía: cuando la sientes, sueles acertar.",
    overconfident: "Marcas «seguro» más de lo que aciertas: antes de marcarlo, comprueba la regla.",
    underconfident: "También aciertas cuando dudas: confía un poco más en lo que sabes.",
    privacy: "Se calcula en este dispositivo, sin telemetría. Solo sale de él en tu copia del dispositivo o, si la activas, en la sincronización cifrada de tu cuenta.",
  },
  en: {
    kicker: "How you learn",
    title: "The way you learn, in numbers",
    intro: "From your answers in cycles: first-time answers, hints, what you remember days later and how often you are right when you say “sure”.",
    lowEvidence: "Little evidence yet: these numbers become reliable with more cycles.",
    columns: { week: "Week of", cycles: "Cycles", minutes: "Minutes", firstTry: "First time", hinted: "With a hint" },
    none: "—",
    weekLine: (minutes, cycles) => `${minutes} min · ${cycles} ${cycles === 1 ? "cycle" : "cycles"}`,
    hints: (now, before) => now === null ? "You have not answered any items this week yet." : `Hints: you needed them in ${now}% of your answers this week${before === null ? "" : ` (previous week: ${before}%)`}.`,
    retention: (kept, total, share) => `Long-term memory: of ${total} concepts reviewed 6 days or more later, you remembered ${kept} (${share}%).`,
    noRetention: "Long-term memory: you have not reviewed any concept 6 days or more later yet.",
    calibration: (sure, unsure) => `When you mark “sure”, you are right first time ${sure ?? "—"}% of the time; when you mark “unsure”, ${unsure ?? "—"}%.`,
    noCalibration: "Mark “sure” or “unsure” before answering and you will see here whether your confidence is right.",
    trustworthy: "Your confidence is a good guide: when you feel sure, you are usually right.",
    overconfident: "You mark “sure” more often than you are right: check the rule before you mark it.",
    underconfident: "You are right when you hesitate too: trust what you know a little more.",
    privacy: "Worked out on this device, with no telemetry. It only leaves the device in your device backup or, if you turn it on, your account's encrypted sync.",
  },
  ko: {
    kicker: "나의 학습 방식",
    title: "숫자로 보는 나의 학습 방식",
    intro: "사이클에서의 답을 바탕으로 합니다. 한 번에 맞힌 답, 힌트, 며칠 뒤에도 기억한 것, ‘확실해요’라고 했을 때의 정확도를 보여 줍니다.",
    lowEvidence: "아직 근거가 적습니다. 사이클을 더 하면 숫자를 믿을 수 있게 됩니다.",
    columns: { week: "주 시작", cycles: "사이클", minutes: "분", firstTry: "한 번에 맞힘", hinted: "힌트 사용" },
    none: "—",
    weekLine: (minutes, cycles) => `${minutes}분 · 사이클 ${cycles}회`,
    hints: (now, before) => now === null ? "이번 주에는 아직 답한 문항이 없습니다." : `힌트: 이번 주 답의 ${now}%에서 힌트가 필요했습니다${before === null ? "" : ` (지난주: ${before}%)`}.`,
    retention: (kept, total, share) => `장기 기억: 6일 이상 지나 복습한 개념 ${total}개 중 ${kept}개를 잘 기억했습니다 (${share}%).`,
    noRetention: "장기 기억: 6일 이상 지나 복습한 개념이 아직 없습니다.",
    calibration: (sure, unsure) => `‘확실해요’를 고르면 ${sure ?? "—"}%, ‘잘 모르겠어요’를 고르면 ${unsure ?? "—"}%를 한 번에 맞힙니다.`,
    noCalibration: "답하기 전에 ‘확실해요’나 ‘잘 모르겠어요’를 고르면 내 확신이 맞는지 여기에서 볼 수 있습니다.",
    trustworthy: "나의 확신은 좋은 길잡이입니다. 확실하다고 느낄 때 대개 맞힙니다.",
    overconfident: "맞히는 것보다 ‘확실해요’를 더 자주 고릅니다. 고르기 전에 규칙을 확인해 보세요.",
    underconfident: "망설일 때도 잘 맞힙니다. 아는 것을 조금 더 믿어 보세요.",
    privacy: "이 기기에서 계산되며 원격 수집은 없습니다. 기기 백업에, 또는 계정 동기화를 켠 경우 암호화된 동기화에만 포함됩니다.",
  },
};
