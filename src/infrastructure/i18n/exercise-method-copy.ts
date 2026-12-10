import type { ExerciseKind } from "@/domain/models/exercise";
import type { Locale } from "@/domain/models/i18n";

/**
 * Story 67: the name of every activity kind, its method in two or three short steps (shown with the
 * explanation and in "How to fix it"), and the labels of the feedback panel. Loaded with the
 * practice screen only.
 */
export type ExerciseMethodCopy = {
  kinds: Record<ExerciseKind, { name: string; steps: string[] }>;
  correctionTitle: string;
  yourAnswer: string;
  correctForm: string;
  why: string;
  whySound: string;
  method: string;
  nowYou: string;
  listenIt: string;
  seeMore: string;
  replaced: (wrong: string, fix: string) => string;
  matchWrong: (left: string, chosen: string, right: string) => string;
};

const es: ExerciseMethodCopy = {
  kinds: {
    "choice": { name: "Elige la respuesta", steps: ["Lee la pregunta y quédate con su palabra clave.", "Busca en el texto la frase que la contiene y léela entera.", "Descarta las opciones que mezclan datos de otras frases."] },
    "listen-choice": { name: "Escucha y elige", steps: ["Lee las opciones antes de escuchar.", "Escucha buscando la idea que se repite o se subraya.", "Si dudas, vuelve a escuchar a ritmo claro."] },
    "minimal-pair": { name: "Par mínimo", steps: ["Escucha solo el sonido que cambia entre las dos palabras.", "Fíjate en la vocal o la consonante: larga o corta, tensa o suave.", "Dilas las dos en voz alta para notar la diferencia."] },
    "cloze": { name: "Completa el hueco", steps: ["Lee la frase entera, no solo el hueco.", "Decide qué falta: tiempo verbal, forma, partícula o conector.", "Relee la frase completa: tiene que sonar natural."] },
    "transform": { name: "Transforma la frase", steps: ["Localiza qué pide cambiar la instrucción.", "Conserva el significado y cambia solo eso.", "Revisa la concordancia y el orden de las palabras."] },
    "translate": { name: "Traduce", steps: ["Traduce la idea, no palabra por palabra.", "Elige primero el verbo y su tiempo.", "Ordena la frase como se dice en el idioma que aprendes."] },
    "dictation": { name: "Dictado", steps: ["Escucha una vez entera sin escribir.", "Escribe por bloques de sentido y vuelve a escuchar.", "Revisa terminaciones y palabras pequeñas: -s, -ed, partículas."] },
    "order": { name: "Ordena la frase", steps: ["Busca primero el sujeto y el verbo.", "Coloca después lo que dice dónde y cuándo.", "Lee la frase en voz alta para comprobarla."] },
    "match": { name: "Une las parejas", steps: ["Empieza por las parejas que tengas claras.", "Deja las dudosas para el final: se resuelven por descarte."] },
    "spot-error": { name: "Encuentra el error", steps: ["Lee la frase entera en voz baja.", "Comprueba cada palabra con la regla: concordancia, tiempo o forma.", "Corrige solo esa palabra; el resto queda igual."] },
    "describe": { name: "Describe la escena", steps: ["Nombra lo que ves con frases cortas.", "Usa los bloques que se piden.", "Añade un detalle de lugar o de tiempo."] },
    "dialogue": { name: "Conversación", steps: ["Lee qué dice la otra persona y qué necesita.", "Elige la respuesta que encaja con la situación y el registro."] },
    "shadow": { name: "Repite con el modelo", steps: ["Escucha el modelo una vez sin hablar.", "Repite a la vez, imitando ritmo y entonación.", "Fíjate en las palabras clave: son las que se comprueban."] },
    "produce": { name: "Escribe", steps: ["Planifica dos o tres ideas antes de escribir.", "Usa los bloques pedidos y conectores.", "Revisa la extensión y los criterios."] },
  },
  correctionTitle: "Cómo se corrige",
  yourAnswer: "Tu respuesta",
  correctForm: "Forma correcta",
  why: "Por qué",
  whySound: "Por qué suena así",
  method: "Cómo hacerlo",
  nowYou: "Ahora escríbela o elígela tú para seguir.",
  listenIt: "Escúchalo",
  seeMore: "Ver más",
  replaced: (wrong, fix) => `«${wrong}» se cambia por «${fix}».`,
  matchWrong: (left, chosen, right) => `${left}: no es «${chosen}», es «${right}».`,
};

const en: ExerciseMethodCopy = {
  kinds: {
    "choice": { name: "Choose the answer", steps: ["Read the question and pick out its key word.", "Find the sentence in the text that has it and read all of it.", "Rule out options that mix details from other sentences."] },
    "listen-choice": { name: "Listen and choose", steps: ["Read the options before you listen.", "Listen for the idea that is repeated or stressed.", "If unsure, listen again at a clear pace."] },
    "minimal-pair": { name: "Minimal pair", steps: ["Listen only for the sound that changes between the two words.", "Notice the vowel or consonant: long or short, tense or soft.", "Say both aloud to feel the difference."] },
    "cloze": { name: "Fill the gap", steps: ["Read the whole sentence, not just the gap.", "Decide what is missing: tense, form, particle or connector.", "Read the full sentence again: it has to sound natural."] },
    "transform": { name: "Transform the sentence", steps: ["Find what the instruction asks you to change.", "Keep the meaning and change only that.", "Check agreement and word order."] },
    "translate": { name: "Translate", steps: ["Translate the idea, not word by word.", "Choose the verb and its tense first.", "Order the sentence the way the language you learn says it."] },
    "dictation": { name: "Dictation", steps: ["Listen once all the way through without writing.", "Write in chunks of meaning and listen again.", "Check endings and small words: -s, -ed, particles."] },
    "order": { name: "Order the sentence", steps: ["Find the subject and the verb first.", "Then place what says where and when.", "Read the sentence aloud to check it."] },
    "match": { name: "Match the pairs", steps: ["Start with the pairs you are sure of.", "Leave the doubtful ones for last: they resolve by elimination."] },
    "spot-error": { name: "Find the mistake", steps: ["Read the whole sentence quietly.", "Check each word against the rule: agreement, tense or form.", "Fix only that word; the rest stays the same."] },
    "describe": { name: "Describe the scene", steps: ["Name what you see in short sentences.", "Use the chunks you are given.", "Add a detail of place or time."] },
    "dialogue": { name: "Conversation", steps: ["Read what the other person says and needs.", "Choose the reply that fits the situation and the register."] },
    "shadow": { name: "Shadow the model", steps: ["Listen to the model once without speaking.", "Repeat along, copying rhythm and intonation.", "Mind the key words: they are what is checked."] },
    "produce": { name: "Write", steps: ["Plan two or three ideas before writing.", "Use the required chunks and connectors.", "Check the length and the criteria."] },
  },
  correctionTitle: "How to fix it",
  yourAnswer: "Your answer",
  correctForm: "Correct form",
  why: "Why",
  whySound: "Why it sounds like this",
  method: "How to do it",
  nowYou: "Now type or choose it yourself to go on.",
  listenIt: "Listen to it",
  seeMore: "See more",
  replaced: (wrong, fix) => `'${wrong}' becomes '${fix}'.`,
  matchWrong: (left, chosen, right) => `${left}: not '${chosen}', but '${right}'.`,
};

const ko: ExerciseMethodCopy = {
  kinds: {
    "choice": { name: "답 고르기", steps: ["질문을 읽고 핵심 단어를 찾으세요.", "글에서 그 단어가 있는 문장을 찾아 끝까지 읽으세요.", "다른 문장의 내용을 섞은 보기는 지우세요."] },
    "listen-choice": { name: "듣고 고르기", steps: ["듣기 전에 보기를 먼저 읽으세요.", "반복되거나 강조되는 내용을 찾으며 들으세요.", "헷갈리면 또렷한 속도로 다시 들으세요."] },
    "minimal-pair": { name: "최소 대립쌍", steps: ["두 단어에서 달라지는 소리에만 집중하세요.", "모음과 자음을 보세요: 긴지 짧은지, 된소리인지 예사소리인지.", "두 단어를 소리 내어 말하며 차이를 느껴 보세요."] },
    "cloze": { name: "빈칸 채우기", steps: ["빈칸만 보지 말고 문장 전체를 읽으세요.", "무엇이 빠졌는지 정하세요: 시제, 형태, 조사 또는 연결어.", "완성한 문장을 다시 읽어 자연스러운지 확인하세요."] },
    "transform": { name: "문장 바꾸기", steps: ["지시문이 무엇을 바꾸라고 하는지 찾으세요.", "뜻은 그대로 두고 그 부분만 바꾸세요.", "호응과 어순을 확인하세요."] },
    "translate": { name: "번역하기", steps: ["단어가 아니라 뜻을 옮기세요.", "먼저 동사와 시제를 정하세요.", "배우는 언어의 어순으로 문장을 놓으세요."] },
    "dictation": { name: "받아쓰기", steps: ["쓰지 말고 처음부터 끝까지 한 번 들으세요.", "의미 단위로 쓰고 다시 들으세요.", "어미와 조사 같은 작은 말을 확인하세요."] },
    "order": { name: "문장 배열", steps: ["먼저 주어와 동사를 찾으세요.", "그다음 장소와 시간을 나타내는 말을 놓으세요.", "소리 내어 읽으며 확인하세요."] },
    "match": { name: "짝 맞추기", steps: ["확실한 짝부터 맞추세요.", "헷갈리는 것은 마지막에 남은 것으로 정하세요."] },
    "spot-error": { name: "틀린 곳 찾기", steps: ["문장 전체를 작게 소리 내어 읽으세요.", "단어마다 규칙을 확인하세요: 호응, 시제, 형태.", "그 단어만 고치고 나머지는 그대로 두세요."] },
    "describe": { name: "장면 묘사", steps: ["보이는 것을 짧은 문장으로 말하세요.", "주어진 표현을 사용하세요.", "장소나 시간에 관한 내용을 하나 더하세요."] },
    "dialogue": { name: "대화", steps: ["상대방이 무엇을 말하고 무엇이 필요한지 읽으세요.", "상황과 말투에 맞는 대답을 고르세요."] },
    "shadow": { name: "따라 말하기", steps: ["먼저 말하지 말고 모델을 한 번 들으세요.", "리듬과 억양을 흉내 내며 동시에 따라 말하세요.", "핵심 단어에 집중하세요. 그 단어로 확인합니다."] },
    "produce": { name: "쓰기", steps: ["쓰기 전에 생각을 두세 가지 정리하세요.", "요구된 표현과 연결어를 사용하세요.", "분량과 기준을 확인하세요."] },
  },
  correctionTitle: "이렇게 고쳐요",
  yourAnswer: "내 답",
  correctForm: "바른 형태",
  why: "이유",
  whySound: "이렇게 소리 나는 이유",
  method: "푸는 방법",
  nowYou: "이제 직접 쓰거나 골라서 넘어가세요.",
  listenIt: "들어 보기",
  seeMore: "더 보기",
  replaced: (wrong, fix) => `‘${wrong}’ → ‘${fix}’`,
  matchWrong: (left, chosen, right) => `${left}: ‘${right}’ (‘${chosen}’ 아님)`,
};

export const exerciseMethodCopy: Record<Locale, ExerciseMethodCopy> = { es, en, ko };
