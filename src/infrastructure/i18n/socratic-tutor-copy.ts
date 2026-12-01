import type { Locale } from "@/domain/models/i18n";
import type { LadderFocus } from "@/domain/models/socratic-writing";

/**
 * The Socratic tutor (story 63): the offline ladder's questions and the panel. Every question asks;
 * none gives the fix. Locate questions may quote the learner's own words (`items`).
 */
type Rungs = { open: string; locate: (items: readonly string[]) => string; rule: string };

export type SocraticTutorCopy = {
  kicker: string;
  title: string;
  intro: string;
  guided: string;
  levels: { open: string; locate: string; rule: string };
  nextHint: string;
  noMoreHints: string;
  ladder: Record<LadderFocus, Rungs>;
  ai: {
    title: string;
    intro: string;
    start: string;
    reply: string;
    send: string;
    replies: (count: number, max: number) => string;
    thinking: string;
    quote: string;
    done: string;
    restart: string;
    fallback: string;
    tutor: string;
    you: string;
  };
};

const list = (items: readonly string[], open: string, close: string, and: string) =>
  items.map((item) => `${open}${item}${close}`).join(items.length > 2 ? ", " : ` ${and} `);

export const socraticTutorCopy: Record<Locale, SocraticTutorCopy> = {
  es: {
    kicker: "Tutor socrático",
    title: "Preguntas que te guían",
    intro: "Te hace preguntas para que encuentres tú la mejora. Nunca te da la respuesta.",
    guided: "Pregunta guía",
    levels: { open: "Para pensar", locate: "Para localizar", rule: "Pista de la regla" },
    nextHint: "Otra pista",
    noMoreHints: "No hay más pistas: revisa tu texto con lo que has descubierto.",
    ladder: {
      length: {
        open: "¿Tu texto tiene la extensión que pide la tarea? ¿Qué parte crecería o sobraría?",
        locate: () => "Vuelve a la tarea punto por punto: ¿cuál has tratado en una sola frase y cuál se alarga sin aportar?",
        rule: "Un párrafo útil tiene idea, ejemplo y cierre: ¿a cuál de tus párrafos le falta o le sobra una de esas partes?",
      },
      paragraphs: {
        open: "¿Dónde empieza y dónde termina cada idea de tu texto?",
        locate: () => "Busca el punto en que cambias de tema: ¿empiezas ahí un párrafo nuevo?",
        rule: "Cada párrafo desarrolla una sola idea: ¿cuántas ideas distintas tiene tu texto y cuántos párrafos?",
      },
      connectors: {
        open: "¿Cómo se relacionan tus frases entre sí: causa, contraste, ejemplo o consecuencia?",
        locate: () => "Lee tus dos primeras frases seguidas: ¿qué palabra mostraría cómo se unen?",
        rule: "Los conectores marcan la relación entre ideas: ¿qué relación de tu texto aparece sin ninguno?",
      },
      variety: {
        open: "¿Repites las mismas palabras o estructuras en varias frases?",
        locate: () => "Busca la palabra que más usas: ¿qué otra palabra diría lo mismo?",
        rule: "Variar el vocabulario muestra dominio: ¿qué sinónimos o expresiones del tema conoces?",
      },
      repetition: {
        open: "¿Hay alguna palabra que aparezca muchas veces en tu texto?",
        locate: (items) => `${list(items, "«", "»", "y")} se repite${items.length > 1 ? "n" : ""}: ¿con qué otra palabra podrías decirlo en una de las veces?`,
        rule: "Un pronombre o un sinónimo evita repetir: ¿en qué frase podrías usar uno?",
      },
      sentences: {
        open: "¿Tus frases tienen una longitud cómoda de leer?",
        locate: () => "Busca tu frase más larga o más corta: ¿podrías dividirla o unirla con la siguiente?",
        rule: "Una frase clara suele llevar una sola idea principal: ¿cuántas lleva tu frase más larga?",
      },
      register: {
        open: "¿El tono de tu texto encaja con quien lo va a leer?",
        locate: (items) => items.length ? `Mira ${list(items, "«", "»", "y")}: ¿lo usarías en un texto formal?` : "Lee tus finales de frase: ¿suenan a conversación o a texto formal?",
        rule: "En la escritura formal se evitan contracciones y palabras coloquiales, y en coreano se escribe en -다: ¿qué cambiarías?",
      },
      grammar: {
        open: "¿Has usado la estructura que pide la tarea?",
        locate: () => "Vuelve a la consigna: ¿qué estructura menciona y en qué frase tuya encajaría?",
        rule: "Repasa en la lección cómo se forma esa estructura: ¿qué frase tuya podría usarla?",
      },
      data: {
        open: "¿Tu descripción incluye las cifras más importantes?",
        locate: () => "Mira el dato más alto y el más bajo: ¿aparecen en tu texto con su número?",
        rule: "Describir datos es comparar cifras concretas: ¿qué dos cifras podrías comparar?",
      },
      overview: {
        open: "¿Hay una frase que resuma la tendencia general antes de los detalles?",
        locate: () => "Lee tu primer párrafo: ¿dice qué cambia más en todo el gráfico?",
        rule: "En la tarea 1 de IELTS el resumen general es obligatorio: ¿cuál es la idea principal del gráfico?",
      },
      position: {
        open: "¿Queda clara tu opinión desde el principio?",
        locate: () => "Lee tu introducción: ¿qué frase dice lo que piensas tú?",
        rule: "En la tarea 2 de IELTS se espera una postura clara al principio y al final: ¿cuál es la tuya en una frase?",
      },
      conclusion: {
        open: "¿Cómo termina tu texto? ¿Cierra la idea principal?",
        locate: () => "Lee tu última frase: ¿resume lo que has defendido o abre un tema nuevo?",
        rule: "Una conclusión retoma la idea principal con otras palabras: ¿cómo la dirías en una frase?",
      },
      keywords: {
        open: "¿Has dicho las ideas clave que aparecen en el modelo?",
        locate: () => "Escucha el modelo otra vez: ¿qué idea menciona que tú no dijiste?",
        rule: "Las ideas clave suelen ser nombres y verbos concretos: ¿qué nombres del modelo faltan en tu respuesta?",
      },
      fillers: {
        open: "¿Hay sonidos o palabras que repites mientras piensas?",
        locate: (items) => items.length ? `Dijiste ${list(items, "«", "»", "y")} varias veces: ¿qué podrías hacer en su lugar mientras piensas?` : "Escucha tu grabación: ¿dónde rellenas los silencios?",
        rule: "Una pausa corta en silencio suena más segura que una muletilla: ¿dónde harías esa pausa?",
      },
      pace: {
        open: "¿Hablaste a un ritmo cómodo para quien te escucha?",
        locate: () => "Escucha tu grabación: ¿en qué parte vas más deprisa o más despacio?",
        rule: "Un buen ritmo agrupa las palabras por ideas y hace pausas entre ellas: ¿dónde irían tus pausas?",
      },
      chunks: {
        open: "¿Has usado las expresiones que pide la tarea?",
        locate: () => "Mira la lista de expresiones: ¿en qué frase tuya encajaría la primera que falta?",
        rule: "Las expresiones fijas se usan enteras, sin cambiar sus palabras: ¿cuál podrías añadir tal cual?",
      },
      reflection: {
        open: "Tu texto cumple todas las comprobaciones. ¿Qué harías distinto si tuvieras la mitad de tiempo?",
        locate: () => "¿Qué parte te costó más y cómo la resolviste?",
        rule: "¿Qué vas a repetir la próxima vez porque te ha funcionado?",
      },
    },
    ai: {
      title: "Hablar con el tutor (IA)",
      intro: "Un diálogo de hasta cinco preguntas sobre tu texto. Cada pregunta gasta una petición de tu cuota diaria.",
      start: "Empezar el diálogo",
      reply: "Tu respuesta",
      send: "Responder",
      replies: (count, max) => `${count} de ${max} respuestas`,
      thinking: "El tutor está pensando su pregunta…",
      quote: "En tu texto",
      done: "Fin del diálogo. Vuelve a tu texto y aplica lo que has descubierto.",
      restart: "Empezar otro diálogo",
      fallback: "El tutor con IA no está disponible ahora: sigue con las preguntas guía.",
      tutor: "Tutor",
      you: "Tú",
    },
  },
  en: {
    kicker: "Socratic tutor",
    title: "Questions that guide you",
    intro: "It asks questions so that you find the improvement yourself. It never gives you the answer.",
    guided: "Guiding question",
    levels: { open: "To think about", locate: "To locate it", rule: "A hint about the rule" },
    nextHint: "Another hint",
    noMoreHints: "No more hints: go back to your text with what you have found.",
    ladder: {
      length: {
        open: "Is your text as long as the task asks? Which part would grow, or could go?",
        locate: () => "Go through the task point by point: which one gets a single sentence, and which one runs on without adding anything?",
        rule: "A useful paragraph has a point, an example and a close: which of your paragraphs is missing one, or has too much?",
      },
      paragraphs: {
        open: "Where does each idea in your text start and end?",
        locate: () => "Find the point where you change topic: do you start a new paragraph there?",
        rule: "Each paragraph develops one idea: how many ideas does your text have, and how many paragraphs?",
      },
      connectors: {
        open: "How do your sentences relate to each other: cause, contrast, example or result?",
        locate: () => "Read your first two sentences together: which word would show how they connect?",
        rule: "Linking words mark the relation between ideas: which relation in your text has none?",
      },
      variety: {
        open: "Do you repeat the same words or structures in several sentences?",
        locate: () => "Find the word you use most: which other word would say the same?",
        rule: "Varied vocabulary shows range: which synonyms or topic expressions do you know?",
      },
      repetition: {
        open: "Is there a word that appears many times in your text?",
        locate: (items) => `${list(items, "“", "”", "and")} ${items.length > 1 ? "come" : "comes"} up again and again: how else could you say it in one of those places?`,
        rule: "A pronoun or a synonym avoids repetition: in which sentence could you use one?",
      },
      sentences: {
        open: "Are your sentences a comfortable length to read?",
        locate: () => "Find your longest or shortest sentence: could you split it, or join it to the next one?",
        rule: "A clear sentence usually carries one main idea: how many does your longest sentence carry?",
      },
      register: {
        open: "Does the tone of your text suit the person who will read it?",
        locate: (items) => items.length ? `Look at ${list(items, "“", "”", "and")}: would you use it in a formal text?` : "Read the ends of your sentences: do they sound like a chat or like a formal text?",
        rule: "Formal writing avoids contractions and informal words, and Korean uses the -다 style: what would you change?",
      },
      grammar: {
        open: "Have you used the structure the task asks for?",
        locate: () => "Go back to the instructions: which structure do they name, and which of your sentences could take it?",
        rule: "Check in the lesson how that structure is formed: which of your sentences could use it?",
      },
      data: {
        open: "Does your description include the most important figures?",
        locate: () => "Look at the highest and the lowest value: are they in your text with their number?",
        rule: "Describing data means comparing concrete figures: which two figures could you compare?",
      },
      overview: {
        open: "Is there a sentence that sums up the overall trend before the details?",
        locate: () => "Read your first paragraph: does it say what changes most across the whole chart?",
        rule: "In IELTS Task 1 an overview is required: what is the main idea of the chart?",
      },
      position: {
        open: "Is your opinion clear from the start?",
        locate: () => "Read your introduction: which sentence says what you think?",
        rule: "IELTS Task 2 expects a clear position at the start and the end: what is yours, in one sentence?",
      },
      conclusion: {
        open: "How does your text end? Does it close the main idea?",
        locate: () => "Read your last sentence: does it sum up what you argued, or open a new topic?",
        rule: "A conclusion restates the main idea in other words: how would you say it in one sentence?",
      },
      keywords: {
        open: "Did you say the key ideas that appear in the model?",
        locate: () => "Listen to the model again: which idea does it mention that you did not?",
        rule: "Key ideas are usually concrete nouns and verbs: which nouns from the model are missing from your answer?",
      },
      fillers: {
        open: "Are there sounds or words you repeat while you think?",
        locate: (items) => items.length ? `You said ${list(items, "“", "”", "and")} several times: what could you do instead while you think?` : "Listen to your recording: where do you fill the silences?",
        rule: "A short silent pause sounds more confident than a filler: where would you make that pause?",
      },
      pace: {
        open: "Did you speak at a pace that is comfortable to follow?",
        locate: () => "Listen to your recording: where do you speed up or slow down?",
        rule: "A good pace groups words into ideas with pauses between them: where would your pauses go?",
      },
      chunks: {
        open: "Have you used the expressions the task asks for?",
        locate: () => "Look at the list of expressions: which of your sentences could take the first missing one?",
        rule: "Fixed expressions are used whole, without changing their words: which one could you add as it is?",
      },
      reflection: {
        open: "Your text passes every check. What would you do differently with half the time?",
        locate: () => "Which part was hardest, and how did you solve it?",
        rule: "What will you do again next time because it worked?",
      },
    },
    ai: {
      title: "Talk to the tutor (AI)",
      intro: "A dialogue of up to five questions about your text. Each question uses one request of your daily quota.",
      start: "Start the dialogue",
      reply: "Your answer",
      send: "Answer",
      replies: (count, max) => `${count} of ${max} answers`,
      thinking: "The tutor is thinking of a question…",
      quote: "In your text",
      done: "End of the dialogue. Go back to your text and apply what you found.",
      restart: "Start another dialogue",
      fallback: "The AI tutor is not available right now: carry on with the guiding questions.",
      tutor: "Tutor",
      you: "You",
    },
  },
  ko: {
    kicker: "소크라테스식 튜터",
    title: "생각을 이끄는 질문",
    intro: "스스로 개선점을 찾을 수 있도록 질문합니다. 정답은 절대 알려 주지 않습니다.",
    guided: "안내 질문",
    levels: { open: "생각해 보기", locate: "위치 찾기", rule: "규칙 힌트" },
    nextHint: "다른 힌트",
    noMoreHints: "힌트가 더 없습니다. 찾은 내용을 바탕으로 글을 다시 살펴보세요.",
    ladder: {
      length: {
        open: "글의 길이가 과제의 요구에 맞나요? 어느 부분을 늘리거나 줄일 수 있을까요?",
        locate: () => "과제를 한 항목씩 다시 보세요. 한 문장으로만 다룬 항목과 별 내용 없이 길어진 항목은 무엇인가요?",
        rule: "좋은 문단에는 주장, 예시, 마무리가 있습니다. 어느 문단에 그중 하나가 빠졌거나 넘치나요?",
      },
      paragraphs: {
        open: "글의 각 생각은 어디에서 시작하고 어디에서 끝나나요?",
        locate: () => "주제가 바뀌는 곳을 찾아보세요. 그곳에서 새 문단을 시작했나요?",
        rule: "한 문단은 한 가지 생각을 다룹니다. 글에 생각은 몇 개이고 문단은 몇 개인가요?",
      },
      connectors: {
        open: "문장들은 서로 어떤 관계인가요? 원인, 대조, 예시, 결과 중 무엇인가요?",
        locate: () => "처음 두 문장을 이어서 읽어 보세요. 두 문장의 관계를 보여 줄 말은 무엇일까요?",
        rule: "접속 표현은 생각 사이의 관계를 보여 줍니다. 글에서 접속 표현 없이 드러나는 관계는 무엇인가요?",
      },
      variety: {
        open: "여러 문장에서 같은 단어나 구조를 반복하고 있나요?",
        locate: () => "가장 많이 쓴 단어를 찾아보세요. 같은 뜻을 가진 다른 단어는 무엇인가요?",
        rule: "다양한 어휘는 실력을 보여 줍니다. 이 주제와 관련해 알고 있는 비슷한 말이나 표현은 무엇인가요?",
      },
      repetition: {
        open: "글에서 여러 번 나오는 단어가 있나요?",
        locate: (items) => `${list(items, "‘", "’", "와")}이(가) 여러 번 나옵니다. 그중 한 곳에서 다르게 말할 수 있을까요?`,
        rule: "대명사나 비슷한 말을 쓰면 반복을 피할 수 있습니다. 어느 문장에서 쓸 수 있을까요?",
      },
      sentences: {
        open: "문장 길이가 읽기에 편한가요?",
        locate: () => "가장 길거나 가장 짧은 문장을 찾아보세요. 나누거나 다음 문장과 이을 수 있을까요?",
        rule: "분명한 문장에는 보통 중심 생각이 하나입니다. 가장 긴 문장에는 몇 개가 있나요?",
      },
      register: {
        open: "글의 말투가 읽을 사람에게 맞나요?",
        locate: (items) => items.length ? `${list(items, "‘", "’", "와")}을(를) 보세요. 격식 있는 글에 쓸 수 있을까요?` : "문장 끝을 읽어 보세요. 대화처럼 들리나요, 격식 있는 글처럼 들리나요?",
        rule: "격식 있는 글에서는 줄임말과 구어 표현을 피하고, 한국어는 -다 체로 씁니다. 무엇을 바꾸겠어요?",
      },
      grammar: {
        open: "과제가 요구하는 문법을 썼나요?",
        locate: () => "과제 지시문을 다시 보세요. 어떤 문법을 말하고 있고, 내 문장 중 어디에 쓸 수 있을까요?",
        rule: "수업에서 그 문법이 어떻게 만들어지는지 확인해 보세요. 어느 문장에 쓸 수 있을까요?",
      },
      data: {
        open: "설명에 가장 중요한 수치가 들어 있나요?",
        locate: () => "가장 높은 값과 가장 낮은 값을 보세요. 글에 그 숫자가 들어 있나요?",
        rule: "자료 설명은 구체적인 수치를 비교하는 것입니다. 어떤 두 수치를 비교할 수 있을까요?",
      },
      overview: {
        open: "세부 내용 앞에 전체적인 경향을 요약하는 문장이 있나요?",
        locate: () => "첫 문단을 읽어 보세요. 그래프 전체에서 가장 크게 변하는 것을 말하고 있나요?",
        rule: "IELTS 과제 1에서는 전체 요약이 꼭 필요합니다. 그래프의 중심 내용은 무엇인가요?",
      },
      position: {
        open: "처음부터 내 의견이 분명하게 드러나나요?",
        locate: () => "서론을 읽어 보세요. 내 생각을 말하는 문장은 어느 것인가요?",
        rule: "IELTS 과제 2에서는 처음과 끝에 분명한 입장이 필요합니다. 내 입장을 한 문장으로 말하면 무엇인가요?",
      },
      conclusion: {
        open: "글은 어떻게 끝나나요? 중심 생각을 마무리하나요?",
        locate: () => "마지막 문장을 읽어 보세요. 주장한 내용을 정리하나요, 새로운 주제를 꺼내나요?",
        rule: "결론은 중심 생각을 다른 말로 다시 말합니다. 한 문장으로 어떻게 말하겠어요?",
      },
      keywords: {
        open: "모델 답변에 나오는 핵심 내용을 말했나요?",
        locate: () => "모델을 다시 들어 보세요. 모델에는 있는데 내가 말하지 않은 내용은 무엇인가요?",
        rule: "핵심 내용은 보통 구체적인 명사와 동사입니다. 모델의 명사 중 내 답변에 없는 것은 무엇인가요?",
      },
      fillers: {
        open: "생각하는 동안 반복하는 소리나 말이 있나요?",
        locate: (items) => items.length ? `${list(items, "‘", "’", "와")}을(를) 여러 번 말했습니다. 생각하는 동안 대신 무엇을 할 수 있을까요?` : "녹음을 들어 보세요. 침묵을 어디에서 채우고 있나요?",
        rule: "짧게 조용히 쉬는 것이 군말보다 자신 있게 들립니다. 어디에서 쉬겠어요?",
      },
      pace: {
        open: "듣는 사람이 따라가기 편한 속도로 말했나요?",
        locate: () => "녹음을 들어 보세요. 어느 부분에서 빨라지거나 느려지나요?",
        rule: "좋은 속도는 의미 단위로 말을 묶고 그 사이에 쉽니다. 어디에서 쉬겠어요?",
      },
      chunks: {
        open: "과제가 요구하는 표현을 썼나요?",
        locate: () => "표현 목록을 보세요. 빠진 첫 번째 표현은 내 문장 중 어디에 들어갈 수 있을까요?",
        rule: "고정 표현은 단어를 바꾸지 않고 그대로 씁니다. 어떤 표현을 그대로 넣을 수 있을까요?",
      },
      reflection: {
        open: "모든 확인을 통과했습니다. 시간이 절반뿐이라면 무엇을 다르게 하겠어요?",
        locate: () => "가장 어려웠던 부분은 무엇이고, 어떻게 해결했나요?",
        rule: "효과가 있었기 때문에 다음에도 할 것은 무엇인가요?",
      },
    },
    ai: {
      title: "튜터와 대화하기 (AI)",
      intro: "내 글에 대해 최대 다섯 개의 질문을 주고받습니다. 질문 하나에 하루 요청 한 번이 쓰입니다.",
      start: "대화 시작",
      reply: "나의 답",
      send: "답하기",
      replies: (count, max) => `답 ${max}개 중 ${count}개`,
      thinking: "튜터가 질문을 생각하고 있습니다…",
      quote: "내 글에서",
      done: "대화가 끝났습니다. 찾은 내용을 글에 적용해 보세요.",
      restart: "새 대화 시작",
      fallback: "지금은 AI 튜터를 사용할 수 없습니다. 안내 질문으로 계속하세요.",
      tutor: "튜터",
      you: "나",
    },
  },
};
