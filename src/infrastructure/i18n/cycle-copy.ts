import type { Locale } from "@/domain/models/i18n";

/**
 * Practice cycle screen (Phase 10.2). Loaded with the session page, so the startup catalog does
 * not grow. Replaces the English and Korean strings the old test session had in the code.
 */
type Counts = { warmUp: number; contrast: number; guided: number };

export type CycleCopy = {
  planKicker: string;
  goalLabel: string;
  goalHint: Record<5 | 10 | 20, string>;
  minutes: (value: number) => string;
  contents: (counts: Counts) => string;
  applyKind: { short: string; full: string; summary: string; speaking: string };
  method: string;
  examMode: string;
  examHint: string;
  start: string;
  retakeConstraint: string;

  inputTitle: { media: string; script: string; authored: string };
  inputMedia: string;
  inputScript: string;
  inputDone: string;
  excerpt: (minutes: number) => string;
  inputReplay: string;
  extensiveTitle: string;
  extensiveHint: string;
  transcriptItem: string;
  reviewNotice: string;

  section: { "warm-up": string; contrast: string; guided: string };
  itemOf: (index: number, total: number) => string;
  confidence: string;
  sure: string;
  unsure: string;
  check: string;
  next: string;
  toApply: string;
  chooseFirst: string;
  typeFirst: string;
  notYet: string;
  rung: { question: string; contrast: string; narrow: string; explain: string };
  nowAnswer: string;
  solved: { "first-try": string; assisted: string; "after-explanation": string };
  notes: { spacing: string; typo: string; punctuation: string };
  lessonToggle: string;
  lesson: string;
  example: string;
  otherReasons: string;
  whyAsk: string;
  whyTitle: string;
  whyRight: string;
  whyWrong: string;
  answer: string;
  listen: string;
  pairQuestion: string;
  keyboard: string;
  keyboardErase: string;
  keyboardSpace: string;
  keyboardShift: string;
  orderHelp: string;
  orderSentence: string;
  orderBank: string;
  orderEmpty: string;
  moveEarlier: string;
  moveLater: string;
  remove: string;
  matchHelp: string;
  matchPlaceholder: string;
  spotHelp: string;
  spotCorrection: string;
  describeHelp: string;
  useChunks: string;
  missingChunks: string;
  you: string;
  shadowHelp: string;
  shadowSelf: string;
  words: (count: number) => string;

  applyKicker: string;
  applyTitle: { short: string; full: string; summary: string; speaking: string };
  applyHint: { short: string; full: string; summary: string; speaking: string };
  criteria: string;
  range: (minimum: number, maximum: number | undefined, unit: "words" | "characters") => string;
  evidence: { checked: string; self: string; none: string };
  speechChecked: (said: number, total: number) => string;
  speechLow: (said: number, total: number) => string;
  listenedBack: string;
  skipRecording: string;
  transcriptUsed: string;
  finish: string;

  outcomeLine: (firstTry: number, assisted: number, explained: number) => string;
  unsolved: (count: number) => string;
  calibration: (right: number, total: number) => string;
  timedOut: string;
  toReview: (count: number) => string;
  path: { "first-try": string; assisted: string; "after-explanation": string; unsolved: string };
  reviewTitle: string;

  exitTitle: string;
  exitText: string;
  /** A cycle left half-way resumes where it stopped (saved on the device). */
  resumed: (step: number, total: number) => string;
  startOver: string;
  keepPractising: string;
  leave: string;
};

const es: CycleCopy = {
  planKicker: "Ciclo de práctica",
  goalLabel: "¿Cuánto tiempo tienes hoy?",
  goalHint: { 5: "Día mínimo: mantiene el hábito.", 10: "Sesión normal.", 20: "Sesión completa, con la tarea entera." },
  minutes: (value) => `${value} min`,
  contents: ({ warmUp, contrast, guided }) => [warmUp ? `${warmUp} de repaso` : "", contrast ? `${contrast} para comparar` : "", `${guided} guiados`].filter(Boolean).join(" · "),
  applyKind: { short: "aplicar en 1–3 frases", full: "aplicar en la tarea completa", summary: "resumir lo escuchado", speaking: "aplicar grabando tu voz" },
  method: "Si fallas, no verás la solución: primero una pregunta guía, luego una pista y solo al final la explicación. La respuesta siempre la das tú.",
  examMode: "Modo examen con tiempo",
  examHint: "Opcional. El tiempo corre y, al llegar a cero, se corrige lo que hayas hecho.",
  start: "Empezar",
  retakeConstraint: "Condición del reintento",

  inputTitle: { media: "Primero, escucha", script: "Primero, escucha", authored: "Primero, el texto" },
  inputMedia: "Mira el vídeo una vez sin subtítulos y repite solo el tramo que te cueste más. Las preguntas tratan sobre él.",
  inputScript: "Escucha el audio. Abre la transcripción solo si la necesitas: entonces la escucha no cuenta como verificada.",
  inputDone: "Ya lo he escuchado",
  excerpt: (minutes) => `Tramo recomendado · ${minutes} min`,
  inputReplay: "Audio del ciclo",
  extensiveTitle: "Escucha extensiva opcional (sin nota)",
  extensiveHint: "Un vídeo real para escuchar por placer otro acento y otro ritmo. No hay preguntas sobre él.",
  transcriptItem: "Abriste la transcripción: este ítem cuenta como lectura y no puntúa.",
  reviewNotice: "Contenido nuevo sin revisión nativa: está comprobado automáticamente (partículas y terminaciones), pero puede tener errores.",

  section: { "warm-up": "Repaso", contrast: "¿Qué notas?", guided: "Práctica guiada" },
  itemOf: (index, total) => `${index} de ${total}`,
  confidence: "Antes de comprobar, ¿cómo lo llevas?",
  sure: "Seguro",
  unsure: "Dudando",
  check: "Comprobar",
  next: "Continuar",
  toApply: "Ir a aplicar",
  chooseFirst: "Elige una respuesta para comprobarla.",
  typeFirst: "Escribe o coloca tu respuesta para comprobarla.",
  notYet: "Aún no.",
  rung: { question: "Pregunta guía", contrast: "Compara", narrow: "Pista", explain: "Explicación" },
  nowAnswer: "Ahora da tú la respuesta.",
  solved: { "first-try": "Correcto a la primera.", assisted: "Correcto con pista.", "after-explanation": "Correcto tras la explicación." },
  notes: { spacing: "Aceptado. Revisa los espacios entre palabras (띄어쓰기).", typo: "Aceptado con una errata: revisa la ortografía.", punctuation: "Aceptado. Revisa las comas: no puntúan aquí, pero cuentan al escribir." },
  lessonToggle: "Ver lección y ejemplo",
  lesson: "Lección",
  example: "Ejemplo",
  otherReasons: "Por qué no las otras",
  whyAsk: "Explícatelo",
  whyTitle: "¿Por qué funciona?",
  whyRight: "Exacto: esa es la razón.",
  whyWrong: "No del todo. La razón es:",
  answer: "Tu respuesta",
  listen: "Escuchar",
  pairQuestion: "¿Cuál has oído?",
  keyboard: "Teclado coreano en pantalla",
  keyboardErase: "Borrar",
  keyboardSpace: "Espacio",
  keyboardShift: "Consonantes tensas",
  orderHelp: "Toca los bloques en orden. Puedes moverlos o quitarlos.",
  orderSentence: "Tu frase",
  orderBank: "Bloques disponibles",
  orderEmpty: "Todavía no has colocado bloques.",
  moveEarlier: "Mover antes",
  moveLater: "Mover después",
  remove: "Quitar",
  matchHelp: "Empareja cada elemento con su pareja.",
  matchPlaceholder: "Elige…",
  spotHelp: "Toca la palabra con el error y escribe la corrección.",
  spotCorrection: "Corrección",
  describeHelp: "Describe la escena.",
  useChunks: "Usa estos bloques",
  missingChunks: "Te falta usar",
  you: "Tú",
  shadowHelp: "Escucha el modelo y repítelo a la vez, con el mismo ritmo.",
  shadowSelf: "Lo he repetido (autoevaluado)",
  words: (count) => `${count} ${count === 1 ? "palabra" : "palabras"}`,

  applyKicker: "Aplica lo aprendido",
  applyTitle: { short: "Escribe de 1 a 3 frases", full: "Tu producción", summary: "Resume lo que escuchaste", speaking: "Tu versión hablada" },
  applyHint: {
    short: "Usa lo que acabas de practicar para responder a esta tarea:",
    full: "Escribe primero sin ayuda y después revisa con los criterios.",
    summary: "En una o dos frases y en el idioma de la práctica: la idea principal y un detalle que la apoye.",
    speaking: "Escucha el modelo, graba tu versión y compárala.",
  },
  criteria: "Revisa antes de terminar",
  range: (minimum, maximum, unit) => `${maximum ? `${minimum}–${maximum}` : `Mínimo ${minimum}`} ${unit === "words" ? "palabras" : "caracteres"}`,
  evidence: { checked: "Producción comprobada", self: "Producción autoevaluada", none: "Producción sin verificar" },
  speechChecked: (said, total) => `Comprobado: se reconocieron ${said} de ${total} palabras clave.`,
  speechLow: (said, total) => `Se reconocieron ${said} de ${total} palabras clave. Prueba otra vez o escúchate tras grabar.`,
  listenedBack: "Me he escuchado y he encontrado una mejora",
  skipRecording: "Terminar sin grabar (no verifica)",
  transcriptUsed: "Abriste la transcripción, así que la escucha no queda verificada.",
  finish: "Terminar ciclo",

  outcomeLine: (firstTry, assisted, explained) => [`${firstTry} a la primera`, assisted ? `${assisted} con pista` : "", explained ? `${explained} tras la explicación` : ""].filter(Boolean).join(" · "),
  unsolved: (count) => `${count} sin terminar`,
  calibration: (right, total) => `Cuando dijiste «seguro», acertaste a la primera ${right} de ${total}.`,
  timedOut: "Se acabó el tiempo: se ha corregido lo que habías hecho.",
  toReview: (count) => `${count} ${count === 1 ? "ítem irá" : "ítems irán"} a tu repaso espaciado.`,
  path: { "first-try": "A la primera", assisted: "Con pista", "after-explanation": "Tras la explicación", unsolved: "Sin terminar" },
  reviewTitle: "Repasa cada ítem",

  exitTitle: "¿Salir de la práctica?",
  exitText: "Tus respuestas quedan guardadas en este dispositivo: al volver a esta etapa sigues donde lo dejaste. La grabación de voz no se guarda.",
  resumed: (step, total) => `Sigues donde lo dejaste: paso ${step} de ${total}. Tus respuestas estaban guardadas en este dispositivo.`,
  startOver: "Empezar de nuevo",
  keepPractising: "Seguir practicando",
  leave: "Salir",
};

const en: CycleCopy = {
  planKicker: "Practice cycle",
  goalLabel: "How much time do you have today?",
  goalHint: { 5: "Minimum day: keeps the habit going.", 10: "A regular session.", 20: "A full session, with the whole task." },
  minutes: (value) => `${value} min`,
  contents: ({ warmUp, contrast, guided }) => [warmUp ? `${warmUp} review` : "", contrast ? `${contrast} to compare` : "", `${guided} guided`].filter(Boolean).join(" · "),
  applyKind: { short: "apply in 1–3 sentences", full: "apply in the full task", summary: "sum up what you heard", speaking: "apply by recording yourself" },
  method: "A miss never shows the solution: first a guiding question, then a hint, and only at the end the explanation. You always give the answer yourself.",
  examMode: "Timed exam mode",
  examHint: "Optional. The clock runs and, at zero, whatever you have done is graded.",
  start: "Start",
  retakeConstraint: "Retake constraint",

  inputTitle: { media: "Listen first", script: "Listen first", authored: "Read first" },
  inputMedia: "Watch the video once without subtitles, then replay only the hardest section. The questions are about it.",
  inputScript: "Listen to the audio. Open the transcript only if you need it: then listening is not verified.",
  inputDone: "I have listened",
  excerpt: (minutes) => `Recommended excerpt · ${minutes} min`,
  inputReplay: "Cycle audio",
  extensiveTitle: "Optional extensive listening (not graded)",
  extensiveHint: "A real video to enjoy another accent and rhythm. There are no questions about it.",
  transcriptItem: "You opened the transcript: this item counts as reading and is not graded.",
  reviewNotice: "New content without native review: it is checked automatically (particles and endings), but it may contain mistakes.",

  section: { "warm-up": "Review", contrast: "What do you notice?", guided: "Guided practice" },
  itemOf: (index, total) => `${index} of ${total}`,
  confidence: "Before checking: how sure are you?",
  sure: "Sure",
  unsure: "Unsure",
  check: "Check",
  next: "Continue",
  toApply: "Go to apply",
  chooseFirst: "Choose an answer to check it.",
  typeFirst: "Type or place your answer to check it.",
  notYet: "Not yet.",
  rung: { question: "Guiding question", contrast: "Compare", narrow: "Hint", explain: "Explanation" },
  nowAnswer: "Now give the answer yourself.",
  solved: { "first-try": "Right first time.", assisted: "Right with a hint.", "after-explanation": "Right after the explanation." },
  notes: { spacing: "Accepted. Check the spaces between words (띄어쓰기).", typo: "Accepted with a typo: check the spelling.", punctuation: "Accepted. Check the commas: they are not graded here, but they matter in writing." },
  lessonToggle: "Show lesson and example",
  lesson: "Lesson",
  example: "Example",
  otherReasons: "Why not the others",
  whyAsk: "Explain it to yourself",
  whyTitle: "Why does it work?",
  whyRight: "Exactly: that is the reason.",
  whyWrong: "Not quite. The reason is:",
  answer: "Your answer",
  listen: "Listen",
  pairQuestion: "Which one did you hear?",
  keyboard: "On-screen Korean keyboard",
  keyboardErase: "Delete",
  keyboardSpace: "Space",
  keyboardShift: "Tense consonants",
  orderHelp: "Tap the blocks in order. You can move or remove them.",
  orderSentence: "Your sentence",
  orderBank: "Available blocks",
  orderEmpty: "No blocks placed yet.",
  moveEarlier: "Move earlier",
  moveLater: "Move later",
  remove: "Remove",
  matchHelp: "Match each item with its pair.",
  matchPlaceholder: "Choose…",
  spotHelp: "Tap the word with the mistake and type the correction.",
  spotCorrection: "Correction",
  describeHelp: "Describe the scene.",
  useChunks: "Use these chunks",
  missingChunks: "Still to use",
  you: "You",
  shadowHelp: "Listen to the model and repeat it at the same time, with the same rhythm.",
  shadowSelf: "I repeated it (self-assessed)",
  words: (count) => `${count} ${count === 1 ? "word" : "words"}`,

  applyKicker: "Apply what you learned",
  applyTitle: { short: "Write 1 to 3 sentences", full: "Your production", summary: "Sum up what you heard", speaking: "Your spoken version" },
  applyHint: {
    short: "Use what you just practised to answer this task:",
    full: "Write without help first, then review against the criteria.",
    summary: "In one or two sentences, in the practice language: the main idea and one detail that supports it.",
    speaking: "Listen to the model, record your version and compare.",
  },
  criteria: "Review before finishing",
  range: (minimum, maximum, unit) => `${maximum ? `${minimum}–${maximum}` : `At least ${minimum}`} ${unit}`,
  evidence: { checked: "Production checked", self: "Production self-assessed", none: "Production not verified" },
  speechChecked: (said, total) => `Checked: ${said} of ${total} key words were recognised.`,
  speechLow: (said, total) => `${said} of ${total} key words were recognised. Try again, or listen back after recording.`,
  listenedBack: "I listened back and found one improvement",
  skipRecording: "Finish without recording (not verified)",
  transcriptUsed: "You opened the transcript, so listening is not verified.",
  finish: "Finish cycle",

  outcomeLine: (firstTry, assisted, explained) => [`${firstTry} first time`, assisted ? `${assisted} with a hint` : "", explained ? `${explained} after the explanation` : ""].filter(Boolean).join(" · "),
  unsolved: (count) => `${count} unfinished`,
  calibration: (right, total) => `When you said "sure", you were right first time ${right} of ${total} times.`,
  timedOut: "Time is up: what you had done has been graded.",
  toReview: (count) => `${count} ${count === 1 ? "item goes" : "items go"} to your spaced review.`,
  path: { "first-try": "First time", assisted: "With a hint", "after-explanation": "After the explanation", unsolved: "Unfinished" },
  reviewTitle: "Review each item",

  exitTitle: "Leave this practice?",
  exitText: "Your answers stay saved on this device: come back to this stage to pick up where you left off. The voice recording is not kept.",
  resumed: (step, total) => `Picking up where you left off: step ${step} of ${total}. Your answers were saved on this device.`,
  startOver: "Start again",
  keepPractising: "Keep practising",
  leave: "Leave",
};

const ko: CycleCopy = {
  planKicker: "연습 사이클",
  goalLabel: "오늘 시간이 얼마나 있나요?",
  goalHint: { 5: "최소한의 날: 습관을 이어 갑니다.", 10: "보통 세션입니다.", 20: "전체 과제까지 하는 완전한 세션입니다." },
  minutes: (value) => `${value}분`,
  contents: ({ warmUp, contrast, guided }) => [warmUp ? `복습 ${warmUp}개` : "", contrast ? `비교 ${contrast}개` : "", `안내 연습 ${guided}개`].filter(Boolean).join(" · "),
  applyKind: { short: "1~3문장으로 적용", full: "전체 과제로 적용", summary: "들은 내용 요약", speaking: "녹음으로 적용" },
  method: "틀려도 정답을 바로 보여 주지 않아요. 먼저 질문, 다음에 힌트, 마지막에 설명이 나옵니다. 답은 언제나 직접 말해요.",
  examMode: "시간제한 시험 모드",
  examHint: "선택 사항입니다. 시간이 흐르고 0이 되면 한 부분까지 채점합니다.",
  start: "시작",
  retakeConstraint: "재시도 조건",

  inputTitle: { media: "먼저 들어 보세요", script: "먼저 들어 보세요", authored: "먼저 읽어 보세요" },
  inputMedia: "자막 없이 영상을 한 번 보고, 가장 어려운 구간만 다시 들으세요. 문제는 이 영상에 관한 것입니다.",
  inputScript: "오디오를 들으세요. 대본은 필요할 때만 여세요. 대본을 열면 듣기는 확인되지 않습니다.",
  inputDone: "다 들었어요",
  excerpt: (minutes) => `권장 구간 · ${minutes}분`,
  inputReplay: "사이클 오디오",
  extensiveTitle: "선택 다독 듣기 (채점 없음)",
  extensiveHint: "다른 억양과 리듬을 즐기며 듣는 실제 영상입니다. 영상에 관한 문제는 없습니다.",
  transcriptItem: "대본을 열었기 때문에 이 항목은 읽기로 처리되어 채점되지 않아요.",
  reviewNotice: "원어민 검토를 거치지 않은 새 콘텐츠입니다. 조사와 어미는 자동으로 확인했지만 오류가 있을 수 있어요.",

  section: { "warm-up": "복습", contrast: "무엇이 보이나요?", guided: "안내 연습" },
  itemOf: (index, total) => `${total}개 중 ${index}번째`,
  confidence: "확인하기 전에: 얼마나 확실한가요?",
  sure: "확실해요",
  unsure: "잘 모르겠어요",
  check: "확인",
  next: "계속",
  toApply: "적용하러 가기",
  chooseFirst: "확인하려면 답을 고르세요.",
  typeFirst: "확인하려면 답을 쓰거나 배치하세요.",
  notYet: "아직이에요.",
  rung: { question: "안내 질문", contrast: "비교", narrow: "힌트", explain: "설명" },
  nowAnswer: "이제 직접 답해 보세요.",
  solved: { "first-try": "한 번에 맞았어요.", assisted: "힌트로 맞았어요.", "after-explanation": "설명 후에 맞았어요." },
  notes: { spacing: "정답으로 인정해요. 띄어쓰기를 확인하세요.", typo: "오타 하나와 함께 인정해요. 철자를 확인하세요.", punctuation: "정답으로 인정해요. 쉼표를 확인하세요. 여기서는 채점하지 않지만 글쓰기에서는 중요해요." },
  lessonToggle: "설명과 예문 보기",
  lesson: "설명",
  example: "예문",
  otherReasons: "다른 답이 아닌 이유",
  whyAsk: "스스로 설명하기",
  whyTitle: "왜 맞을까요?",
  whyRight: "맞아요. 그게 이유예요.",
  whyWrong: "조금 달라요. 이유는:",
  answer: "내 답",
  listen: "듣기",
  pairQuestion: "어느 것을 들었나요?",
  keyboard: "화면 한글 자판",
  keyboardErase: "지우기",
  keyboardSpace: "띄어쓰기",
  keyboardShift: "된소리",
  orderHelp: "블록을 순서대로 누르세요. 옮기거나 뺄 수 있어요.",
  orderSentence: "내 문장",
  orderBank: "남은 블록",
  orderEmpty: "아직 놓은 블록이 없어요.",
  moveEarlier: "앞으로",
  moveLater: "뒤로",
  remove: "빼기",
  matchHelp: "각 항목을 짝과 연결하세요.",
  matchPlaceholder: "고르세요…",
  spotHelp: "틀린 단어를 누르고 고친 말을 쓰세요.",
  spotCorrection: "고친 말",
  describeHelp: "장면을 묘사하세요.",
  useChunks: "이 표현을 쓰세요",
  missingChunks: "아직 안 쓴 표현",
  you: "나",
  shadowHelp: "모델을 듣고 같은 리듬으로 동시에 따라 말하세요.",
  shadowSelf: "따라 말했어요 (자기 평가)",
  words: (count) => `${count}단어`,

  applyKicker: "배운 것을 적용하세요",
  applyTitle: { short: "1~3문장 쓰기", full: "나의 수행", summary: "들은 내용 요약하기", speaking: "말하기 버전" },
  applyHint: {
    short: "방금 연습한 것을 사용해 이 과제에 답하세요:",
    full: "먼저 도움 없이 쓰고, 기준에 맞춰 검토하세요.",
    summary: "연습 언어로 한두 문장: 중심 내용과 그것을 뒷받침하는 세부 내용 하나.",
    speaking: "모델을 듣고 내 버전을 녹음해 비교하세요.",
  },
  criteria: "마치기 전에 확인하세요",
  range: (minimum, maximum, unit) => `${maximum ? `${minimum}–${maximum}` : `최소 ${minimum}`}${unit === "words" ? "단어" : "자"}`,
  evidence: { checked: "수행 확인됨", self: "자기 평가한 수행", none: "수행 미확인" },
  speechChecked: (said, total) => `확인: 핵심어 ${total}개 중 ${said}개가 인식되었어요.`,
  speechLow: (said, total) => `핵심어 ${total}개 중 ${said}개가 인식되었어요. 다시 해 보거나 녹음 후 들어 보세요.`,
  listenedBack: "녹음을 다시 듣고 개선점 하나를 찾았어요",
  skipRecording: "녹음 없이 마치기 (확인 안 됨)",
  transcriptUsed: "대본을 열었기 때문에 듣기는 확인되지 않았어요.",
  finish: "사이클 마치기",

  outcomeLine: (firstTry, assisted, explained) => [`한 번에 ${firstTry}개`, assisted ? `힌트로 ${assisted}개` : "", explained ? `설명 후 ${explained}개` : ""].filter(Boolean).join(" · "),
  unsolved: (count) => `미완료 ${count}개`,
  calibration: (right, total) => `"확실해요"라고 한 ${total}번 중 ${right}번은 한 번에 맞았어요.`,
  timedOut: "시간이 끝났어요. 한 부분까지 채점했어요.",
  toReview: (count) => `${count}개 항목이 간격 복습에 추가돼요.`,
  path: { "first-try": "한 번에", assisted: "힌트로", "after-explanation": "설명 후", unsolved: "미완료" },
  reviewTitle: "항목별 복습",

  exitTitle: "연습을 그만둘까요?",
  exitText: "답은 이 기기에 저장돼요. 이 단계로 돌아오면 멈춘 곳부터 이어서 할 수 있어요. 음성 녹음은 저장되지 않아요.",
  resumed: (step, total) => `멈춘 곳부터 이어서 해요: ${total}단계 중 ${step}단계. 답은 이 기기에 저장되어 있었어요.`,
  startOver: "처음부터 다시",
  keepPractising: "계속 연습",
  leave: "나가기",
};

export const cycleCopy: Record<Locale, CycleCopy> = { es, en, ko };
