import type { Locale } from "@/domain/models/i18n";
import type { ChallengeMetric } from "@/domain/models/challenges";
import type { CompanionMessage } from "@/domain/models/companion";
import type { MasteryEvidence, MasteryState } from "@/domain/models/mastery-map";
import type { MissionCheckId, MissionKind } from "@/domain/models/missions";

type MissionHint = Exclude<MissionCheckId, "length"> | "lengthShort" | "lengthLong";

/**
 * Phase 10.6 texts: mastery map, missions, challenges and the companion. Only lazy screens import
 * this module, so none of it reaches the startup bundle.
 */
export type MotivationCopy = {
  mastery: {
    kicker: string;
    title: (language: string) => string;
    intro: string;
    languages: { en: string; ko: string };
    states: Record<MasteryState, string>;
    counts: (counts: Record<MasteryState, number>) => string;
    review: (count: number) => string;
    reviewHint: string;
    nothingFades: string;
    columns: { concept: string; state: string; evidence: string };
    firstTry: (right: number, answers: number) => string;
    daysAgo: (days: number) => string;
    evidence: Record<MasteryEvidence, string>;
    notYet: string;
    /** Stages without an authored bank train one concept per skill. */
    general: (skill: string) => string;
    empty: string;
    /** A line in the learning analysis panel. */
    summary: (mastered: number, fading: number) => string;
    open: (language: string) => string;
  };
  /** The line that closes a cycle: where to start tomorrow. */
  reflection: {
    title: string;
    focus: (concept: string) => string;
    allFirst: string;
  };
  missions: {
    kicker: string;
    title: string;
    intro: string;
    count: (stamped: number, total: number) => string;
    nextShort: string;
    languages: { en: string; ko: string };
    kinds: Record<MissionKind, string>;
    stamped: (date: string) => string;
    pending: string;
    back: string;
    notFound: string;
    read: string;
    questions: string;
    scene: string;
    write: string;
    check: string;
    results: string;
    checks: Record<MissionCheckId, string>;
    lengthValue: (value: number, unit: "words" | "characters", min: number, max: number) => string;
    chunksValue: (used: number, needed: number) => string;
    passed: string;
    failed: string;
    /** Generic guiding questions for a failed check: never the fix. */
    hints: Record<MissionHint, string>;
    model: string;
    modelNote: string;
    complete: string;
    draftNote: string;
    entry: { kicker: string; title: string; text: string; action: string };
  };
  challenges: {
    kicker: string;
    weekly: Record<ChallengeMetric, (target: number) => string>;
    progress: (value: number, target: number) => string;
    done: string;
    ends: (date: string) => string;
    seasonal: (festival: string, target: number) => string;
    seasonalDone: (festival: string) => string;
    upcoming: (festival: string, days: number) => string;
    rewards: string;
  };
  companion: {
    /** Messages take the number of fading concepts where it matters. */
    messages: Record<CompanionMessage, (count: number) => string>;
    /** One process tip per day on Home. */
    tips: string[];
    tipLabel: string;
  };
};

export const motivationCopy: Record<Locale, MotivationCopy> = {
  es: {
    mastery: {
      kicker: "Mapa de dominio",
      title: (language) => `Lo que dominas en ${language}`,
      intro: "Sale de tus respuestas, no de casillas. Dominado: 8 de tus últimas 10 respuestas a la primera y buen recuerdo hoy.",
      languages: { en: "inglés", ko: "coreano" },
      states: { mastered: "Dominado", fading: "Se está olvidando", learning: "En progreso", next: "Siguiente" },
      counts: (counts) => [counts.mastered && `${counts.mastered} dominados`, counts.fading && `${counts.fading} se están olvidando`, counts.learning && `${counts.learning} en progreso`, counts.next && `${counts.next} siguientes`].filter(Boolean).join(" · "),
      review: (count) => `Repasar lo que se olvida (${count})`,
      reviewHint: "Abre un ciclo que practica primero esos conceptos.",
      nothingFades: "Nada se está olvidando: buen momento para avanzar.",
      columns: { concept: "Concepto", state: "Estado", evidence: "Evidencia" },
      firstTry: (right, answers) => `${right}/${answers} a la primera`,
      daysAgo: (days) => days === 0 ? "hoy" : days === 1 ? "hace 1 día" : `hace ${days} días`,
      evidence: { low: "poca evidencia", medium: "evidencia media", high: "mucha evidencia" },
      notYet: "aún sin practicar",
      general: (skill) => `${skill}: práctica general`,
      empty: "Aún no hay conceptos que mostrar en esta habilidad.",
      summary: (mastered, fading) => `Conceptos dominados: ${mastered} · se están olvidando: ${fading}.`,
      open: (language) => `Mapa de dominio de ${language}`,
    },
    missions: {
      kicker: "Misiones",
      title: "Usa el idioma en situaciones reales",
      intro: "Cada misión se completa solo cuando tu texto pasa las comprobaciones. Si algo falla, recibes una pregunta que te guía, no la corrección. Al terminar, queda sellada con la fecha.",
      count: (stamped, total) => `${stamped} de ${total} misiones selladas`,
      nextShort: "Siguiente misión",
      languages: { en: "Inglés", ko: "Coreano" },
      kinds: { message: "Mensaje", introduce: "Presentación", describe: "Descripción", notice: "Aviso" },
      stamped: (date) => `Sellada el ${date}`,
      pending: "Pendiente",
      back: "Todas las misiones",
      notFound: "Esa misión no existe. Elige una de la lista.",
      read: "Lee el aviso",
      questions: "Comprueba que lo has entendido",
      scene: "La ilustración",
      write: "Tu texto",
      check: "Comprobar",
      results: "Comprobaciones",
      checks: { comprehension: "Comprensión del aviso", length: "Longitud", greeting: "Saludo", closing: "Despedida", question: "Una pregunta", chunks: "Expresiones de la misión", register: "Registro" },
      lengthValue: (value, unit, min, max) => `${value} ${unit === "words" ? "palabras" : "caracteres"} (entre ${min} y ${max})`,
      chunksValue: (used, needed) => `${used} de ${needed} necesarias`,
      passed: "Cumplido",
      failed: "Falta",
      hints: {
        comprehension: "Vuelve al aviso: ¿qué palabras exactas responden a cada pregunta?",
        lengthShort: "¿Qué detalle concreto podrías añadir para que se entienda tu situación?",
        lengthLong: "¿Qué frase podrías quitar sin perder la idea principal?",
        greeting: "¿Cómo empieza un mensaje formal a alguien que no conoces?",
        closing: "¿Con qué fórmula te despides en un mensaje formal?",
        question: "¿Qué quieres que te respondan? ¿Lo has preguntado de forma directa?",
        chunks: "¿Qué expresión de la lista encaja con lo que quieres decir?",
        register: "¿Usarías cada palabra con un profesor? ¿Termina cada frase con una forma cortés?",
      },
      model: "Ver un modelo",
      modelNote: "Es una forma posible, no la única: compárala con la tuya.",
      complete: "Misión cumplida: sellada con la fecha de hoy.",
      draftNote: "Tu texto se guarda solo en este dispositivo, salvo que actives la sincronización de borradores.",
      entry: { kicker: "Misiones", title: "Usa el idioma en situaciones reales", text: "Escribe a una universidad, preséntate, describe una ilustración o responde a un aviso. Cada misión cumplida queda sellada.", action: "Ver las misiones" },
    },
    challenges: {
      kicker: "Reto de la semana",
      weekly: {
        "practice-days": (target) => `Practica ${target} días distintos esta semana.`,
        cycles: (target) => `Completa ${target} ciclos de práctica esta semana.`,
        "first-try": (target) => `Acierta ${target} respuestas a la primera esta semana.`,
        reviews: (target) => `Repasa ${target} tarjetas esta semana.`,
        missions: (target) => target === 1 ? "Completa una misión esta semana." : `Completa ${target} misiones esta semana.`,
      },
      progress: (value, target) => `${Math.min(value, target)} de ${target}`,
      done: "Reto cumplido esta semana.",
      ends: (date) => `Cambia el lunes; esta semana termina el ${date}.`,
      seasonal: (festival, target) => `Reto de ${festival}: ${target} prácticas de coreano mientras dura la fiesta.`,
      seasonalDone: (festival) => `Reto de ${festival} cumplido.`,
      upcoming: (festival, days) => `Pronto: ${festival} en ${days} días, con su propio reto.`,
      rewards: "Las recompensas son pegatinas para tu colección. Nunca se pierden.",
    },
    companion: {
      messages: {
        "home-start": () => "Un ciclo corto basta para hoy: lo importante es empezar.",
        "home-fading": (count) => count === 1 ? "Un concepto se está olvidando: un repaso de unos minutos lo recupera." : `${count} conceptos se están olvidando: un repaso de unos minutos los recupera.`,
        "home-done": () => "Plan de hoy hecho. Descansar también forma parte de aprender.",
        "home-practised": () => "Ya has practicado hoy: lo que repites en días distintos se queda.",
        "cycle-focus": () => "Lee la pregunta entera antes de responder.",
        "cycle-ladder": () => "Pensar en la pregunta guía es lo que fija la regla.",
        "result-first-try": () => "Casi todo a la primera: tu forma de repasar funciona.",
        "result-hints": () => "Las pistas de hoy son las que mañana ya no necesitarás.",
        "result-steady": () => "Cada ciclo deja evidencia de lo que sabes.",
        "mastery-fading": () => "Lo que se olvida vuelve rápido si lo repasas ahora.",
        "mastery-growing": () => "Cada concepto dominado sale de tus respuestas, no de la suerte.",
        "mastery-new": () => "El mapa se llena con tus respuestas: empieza por una etapa.",
      },
      tips: [
        "Antes de pedir una pista, pregúntate qué pide exactamente la frase.",
        "Di la respuesta en voz alta antes de escribirla: recordar fija más que releer.",
        "Mezclar habilidades en una semana cuesta más, y por eso se recuerda mejor.",
        "Si fallas, escribe en una línea por qué: así el error se convierte en regla.",
        "Practicar poco cada día rinde más que mucho un solo día.",
      ],
      tipLabel: "Consejo del día",
    },
    reflection: {
      title: "Para mañana",
      focus: (concept) => `empieza por «${concept}»: es lo que más ayuda necesitó hoy.`,
      allFirst: "todo salió a la primera: sigue con la siguiente etapa.",
    },
  },
  en: {
    mastery: {
      kicker: "Mastery map",
      title: (language) => `What you have mastered in ${language}`,
      intro: "It comes from your answers, not from ticks. Mastered: 8 of your last 10 answers right first time and good recall today.",
      languages: { en: "English", ko: "Korean" },
      states: { mastered: "Mastered", fading: "Fading", learning: "In progress", next: "Next" },
      counts: (counts) => [counts.mastered && `${counts.mastered} mastered`, counts.fading && `${counts.fading} fading`, counts.learning && `${counts.learning} in progress`, counts.next && `${counts.next} next`].filter(Boolean).join(" · "),
      review: (count) => `Review what is fading (${count})`,
      reviewHint: "Opens a cycle that practises those concepts first.",
      nothingFades: "Nothing is fading: a good moment to move on.",
      columns: { concept: "Concept", state: "State", evidence: "Evidence" },
      firstTry: (right, answers) => `${right}/${answers} first time`,
      daysAgo: (days) => days === 0 ? "today" : days === 1 ? "1 day ago" : `${days} days ago`,
      evidence: { low: "little evidence", medium: "some evidence", high: "plenty of evidence" },
      notYet: "not practised yet",
      general: (skill) => `${skill}: general practice`,
      empty: "No concepts to show in this skill yet.",
      summary: (mastered, fading) => `Concepts mastered: ${mastered} · fading: ${fading}.`,
      open: (language) => `${language} mastery map`,
    },
    missions: {
      kicker: "Missions",
      title: "Use the language in real situations",
      intro: "A mission is complete only when your text passes its checks. If something is missing, you get a guiding question, not the correction. Once done, it is stamped with the date.",
      count: (stamped, total) => `${stamped} of ${total} missions stamped`,
      nextShort: "Next mission",
      languages: { en: "English", ko: "Korean" },
      kinds: { message: "Message", introduce: "Introduction", describe: "Description", notice: "Notice" },
      stamped: (date) => `Stamped on ${date}`,
      pending: "Not done yet",
      back: "All missions",
      notFound: "That mission does not exist. Choose one from the list.",
      read: "Read the notice",
      questions: "Check that you understood it",
      scene: "The illustration",
      write: "Your text",
      check: "Check",
      results: "Checks",
      checks: { comprehension: "Understanding the notice", length: "Length", greeting: "Greeting", closing: "Closing", question: "A question", chunks: "Mission expressions", register: "Register" },
      lengthValue: (value, unit, min, max) => `${value} ${unit === "words" ? "words" : "characters"} (between ${min} and ${max})`,
      chunksValue: (used, needed) => `${used} of ${needed} needed`,
      passed: "Done",
      failed: "Missing",
      hints: {
        comprehension: "Go back to the notice: which exact words answer each question?",
        lengthShort: "What specific detail could you add so your situation is clear?",
        lengthLong: "Which sentence could you remove without losing the main idea?",
        greeting: "How does a formal message to someone you do not know begin?",
        closing: "Which phrase do you use to sign off a formal message?",
        question: "What do you want them to answer? Have you asked it directly?",
        chunks: "Which expression from the list fits what you want to say?",
        register: "Would you use each word with a professor? Does every sentence end politely?",
      },
      model: "See a model",
      modelNote: "It is one possible answer, not the only one: compare it with yours.",
      complete: "Mission complete: stamped with today's date.",
      draftNote: "Your text is saved on this device only, unless you turn on draft synchronisation.",
      entry: { kicker: "Missions", title: "Use the language in real situations", text: "Write to a university, introduce yourself, describe an illustration or reply to a notice. Each completed mission is stamped.", action: "See the missions" },
    },
    challenges: {
      kicker: "Challenge of the week",
      weekly: {
        "practice-days": (target) => `Practise on ${target} different days this week.`,
        cycles: (target) => `Complete ${target} practice cycles this week.`,
        "first-try": (target) => `Get ${target} answers right first time this week.`,
        reviews: (target) => `Review ${target} cards this week.`,
        missions: (target) => target === 1 ? "Complete one mission this week." : `Complete ${target} missions this week.`,
      },
      progress: (value, target) => `${Math.min(value, target)} of ${target}`,
      done: "Challenge done this week.",
      ends: (date) => `It changes on Monday; this week ends on ${date}.`,
      seasonal: (festival, target) => `${festival} challenge: ${target} Korean practices while the festival lasts.`,
      seasonalDone: (festival) => `${festival} challenge done.`,
      upcoming: (festival, days) => `Soon: ${festival} in ${days} days, with its own challenge.`,
      rewards: "Rewards are stickers for your collection. They are never lost.",
    },
    companion: {
      messages: {
        "home-start": () => "A short cycle is enough for today: what matters is starting.",
        "home-fading": (count) => count === 1 ? "One concept is fading: a few minutes of review bring it back." : `${count} concepts are fading: a few minutes of review bring them back.`,
        "home-done": () => "Today's plan is done. Resting is part of learning too.",
        "home-practised": () => "You have practised today: what you repeat on different days stays.",
        "cycle-focus": () => "Read the whole question before you answer.",
        "cycle-ladder": () => "Thinking through the guiding question is what fixes the rule.",
        "result-first-try": () => "Nearly all first time: the way you review is working.",
        "result-hints": () => "Today's hints are the ones you will not need tomorrow.",
        "result-steady": () => "Every cycle leaves evidence of what you know.",
        "mastery-fading": () => "What fades comes back quickly if you review it now.",
        "mastery-growing": () => "Every mastered concept comes from your answers, not from luck.",
        "mastery-new": () => "The map fills with your answers: start with a stage.",
      },
      tips: [
        "Before asking for a hint, ask yourself what the sentence needs exactly.",
        "Say the answer aloud before typing it: recalling fixes more than rereading.",
        "Mixing skills in a week feels harder, and that is why it sticks.",
        "When you miss, write one line on why: the mistake becomes a rule.",
        "A little practice every day beats a lot on a single day.",
      ],
      tipLabel: "Tip of the day",
    },
    reflection: {
      title: "For tomorrow",
      focus: (concept) => `start with “${concept}”: it needed the most help today.`,
      allFirst: "everything was right first time: move on to the next stage.",
    },
  },
  ko: {
    mastery: {
      kicker: "숙달 지도",
      title: (language) => `${language}에서 익힌 것`,
      intro: "체크 표시가 아니라 실제 답에서 나온 결과입니다. 익힘: 최근 10개 답 중 8개를 한 번에 맞히고 오늘도 잘 기억하는 상태.",
      languages: { en: "영어", ko: "한국어" },
      states: { mastered: "익힘", fading: "잊어 가는 중", learning: "연습 중", next: "다음" },
      counts: (counts) => [counts.mastered && `익힘 ${counts.mastered}`, counts.fading && `잊어 가는 중 ${counts.fading}`, counts.learning && `연습 중 ${counts.learning}`, counts.next && `다음 ${counts.next}`].filter(Boolean).join(" · "),
      review: (count) => `잊어 가는 개념 복습하기 (${count})`,
      reviewHint: "그 개념부터 연습하는 사이클을 엽니다.",
      nothingFades: "잊어 가는 개념이 없습니다. 다음 단계로 나아가기 좋은 때입니다.",
      columns: { concept: "개념", state: "상태", evidence: "근거" },
      firstTry: (right, answers) => `${answers}개 중 ${right}개 한 번에 맞힘`,
      daysAgo: (days) => days === 0 ? "오늘" : `${days}일 전`,
      evidence: { low: "근거 적음", medium: "근거 보통", high: "근거 많음" },
      notYet: "아직 연습 전",
      general: (skill) => `${skill}: 일반 연습`,
      empty: "이 영역에는 아직 보여 줄 개념이 없습니다.",
      summary: (mastered, fading) => `익힌 개념: ${mastered}개 · 잊어 가는 개념: ${fading}개`,
      open: (language) => `${language} 숙달 지도`,
    },
    missions: {
      kicker: "미션",
      title: "실제 상황에서 언어 사용하기",
      intro: "글이 모든 확인을 통과해야 미션이 완료됩니다. 부족한 부분이 있으면 정답 대신 생각을 이끄는 질문을 받습니다. 완료하면 날짜가 적힌 도장이 찍힙니다.",
      count: (stamped, total) => `미션 ${total}개 중 ${stamped}개 완료`,
      nextShort: "다음 미션",
      languages: { en: "영어", ko: "한국어" },
      kinds: { message: "메시지", introduce: "자기소개", describe: "묘사", notice: "공지" },
      stamped: (date) => `${date} 완료`,
      pending: "진행 전",
      back: "모든 미션",
      notFound: "없는 미션입니다. 목록에서 골라 주세요.",
      read: "공지를 읽으세요",
      questions: "이해했는지 확인하세요",
      scene: "그림",
      write: "나의 글",
      check: "확인하기",
      results: "확인 결과",
      checks: { comprehension: "공지 이해", length: "길이", greeting: "인사", closing: "끝인사", question: "질문", chunks: "미션 표현", register: "말투" },
      lengthValue: (value, unit, min, max) => `${value}${unit === "words" ? "단어" : "자"} (${min}~${max})`,
      chunksValue: (used, needed) => `필요한 ${needed}개 중 ${used}개`,
      passed: "완료",
      failed: "부족",
      hints: {
        comprehension: "공지를 다시 보세요. 각 질문에 답하는 정확한 말은 무엇인가요?",
        lengthShort: "상황이 잘 전달되도록 어떤 구체적인 내용을 더할 수 있을까요?",
        lengthLong: "핵심을 잃지 않고 뺄 수 있는 문장은 무엇인가요?",
        greeting: "모르는 사람에게 보내는 격식 있는 메시지는 어떻게 시작하나요?",
        closing: "격식 있는 메시지는 어떤 표현으로 끝맺나요?",
        question: "상대가 무엇에 답해 주기를 바라나요? 직접 물어보았나요?",
        chunks: "목록의 표현 중 하고 싶은 말에 맞는 것은 무엇인가요?",
        register: "교수님께도 이 표현을 쓸 수 있을까요? 모든 문장이 공손하게 끝나나요?",
      },
      model: "예시 보기",
      modelNote: "가능한 답 중 하나일 뿐입니다. 내 글과 비교해 보세요.",
      complete: "미션 완료: 오늘 날짜로 도장이 찍혔습니다.",
      draftNote: "초안 동기화를 켜지 않으면 글은 이 기기에만 저장됩니다.",
      entry: { kicker: "미션", title: "실제 상황에서 언어 사용하기", text: "대학교에 메일을 쓰고, 자기소개를 하고, 그림을 묘사하거나 공지에 답해 보세요. 완료한 미션에는 도장이 찍힙니다.", action: "미션 보기" },
    },
    challenges: {
      kicker: "이번 주 도전",
      weekly: {
        "practice-days": (target) => `이번 주에 서로 다른 ${target}일 동안 연습하세요.`,
        cycles: (target) => `이번 주에 연습 사이클을 ${target}번 완료하세요.`,
        "first-try": (target) => `이번 주에 ${target}개의 답을 한 번에 맞혀 보세요.`,
        reviews: (target) => `이번 주에 카드 ${target}장을 복습하세요.`,
        missions: (target) => `이번 주에 미션 ${target}개를 완료하세요.`,
      },
      progress: (value, target) => `${target} 중 ${Math.min(value, target)}`,
      done: "이번 주 도전 완료.",
      ends: (date) => `월요일에 바뀝니다. 이번 주는 ${date}에 끝납니다.`,
      seasonal: (festival, target) => `${festival} 도전: 명절 기간에 한국어 연습 ${target}번.`,
      seasonalDone: (festival) => `${festival} 도전 완료.`,
      upcoming: (festival, days) => `곧 ${festival}: ${days}일 후, 명절 도전이 시작됩니다.`,
      rewards: "보상은 스티커이며 절대 사라지지 않습니다.",
    },
    companion: {
      messages: {
        "home-start": () => "오늘은 짧은 사이클 하나면 충분합니다. 중요한 것은 시작하는 것입니다.",
        "home-fading": (count) => `잊어 가는 개념이 ${count}개 있습니다. 몇 분 복습하면 되살아납니다.`,
        "home-done": () => "오늘 계획을 마쳤습니다. 쉬는 것도 배움의 일부입니다.",
        "home-practised": () => "오늘 이미 연습했습니다. 여러 날에 걸쳐 반복한 것은 오래 남습니다.",
        "cycle-focus": () => "답하기 전에 질문을 끝까지 읽어 보세요.",
        "cycle-ladder": () => "안내 질문을 생각해 보는 과정이 규칙을 기억하게 합니다.",
        "result-first-try": () => "거의 모두 한 번에 맞혔습니다. 복습 방법이 효과가 있습니다.",
        "result-hints": () => "오늘 받은 힌트는 내일이면 필요 없을 것입니다.",
        "result-steady": () => "모든 사이클은 내가 아는 것의 근거를 남깁니다.",
        "mastery-fading": () => "잊어 가는 것도 지금 복습하면 금방 돌아옵니다.",
        "mastery-growing": () => "익힌 개념은 운이 아니라 나의 답에서 나온 결과입니다.",
        "mastery-new": () => "지도는 나의 답으로 채워집니다. 한 단계부터 시작해 보세요.",
      },
      tips: [
        "힌트를 보기 전에 문장이 정확히 무엇을 요구하는지 스스로 물어보세요.",
        "쓰기 전에 답을 소리 내어 말해 보세요. 떠올리는 것이 다시 읽는 것보다 효과적입니다.",
        "한 주에 여러 영역을 섞으면 더 어렵게 느껴지지만, 그래서 더 오래 기억됩니다.",
        "틀렸다면 이유를 한 줄로 적어 보세요. 실수가 규칙이 됩니다.",
        "하루에 많이 하는 것보다 매일 조금씩 하는 것이 낫습니다.",
      ],
      tipLabel: "오늘의 팁",
    },
    reflection: {
      title: "내일을 위해",
      focus: (concept) => `“${concept}”부터 시작하세요. 오늘 가장 많은 도움이 필요했던 개념입니다.`,
      allFirst: "모두 한 번에 맞혔습니다. 다음 단계로 넘어가세요.",
    },
  },
};
