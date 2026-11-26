import { h, stageExercises } from "../build";

export default stageExercises({
  language: "ko", skill: "pronunciation", stageId: "ko-pronunciation-05", level: 2,
  concepts: {
    "ko:repair": {
      q: h("¿La frase corrige el error con calma y sigue adelante?"),
      x: h("Para corregirte con naturalidad: 다시 말씀드리면, 더 정확히 말씀드리면, A가 아니라 B입니다. Corregirse con calma transmite control."),
    },
    "ko:nasalization": {
      q: h("¿Qué consonante viene justo después de la consonante final?"),
      x: h("Nasalización: ㅂ, ㄷ y ㄱ finales se vuelven ㅁ, ㄴ y ㅇ ante ㄴ o ㅁ: 합니다 [함니다], 작년 [장년], 국물 [궁물]."),
    },
    "ko:fillers": {
      q: h("¿Qué expresión usaría un hablante coreano para ganar tiempo sin parecer inseguro?"),
      x: h("Para pensar: 음…, 글쎄요, 좋은 질문이네요, 잠시 생각해 보겠습니다. Evita alargar «어어» y no metas muletillas en español."),
    },
  },
}, (make) => [
  make.choice("ko:repair", h("En la entrevista te equivocas de año. ¿Qué dices?"), [
    ["아, 죄송합니다. 2024년이 아니라 2025년입니다.", h("Corrige con calma y sigue.")],
    ["아니아니아니!", h("Llama la atención sobre el error.")],
    ["몰라요.", h("Abandona la respuesta.")],
  ], 0),
  make.cloze("ko:repair", "더 정확히 ___, 그 경험이 관심을 만든 것이 아니라 질문을 분명하게 했습니다.", ["말씀드리면", "말하면"], {
    audio: "더 정확히 말씀드리면, 그 경험이 관심을 만든 것이 아니라 질문을 분명하게 했습니다.",
  }),
  make.cloze("ko:repair", "그 경험이 관심을 만든 것이 ___ 질문을 분명하게 했습니다.", "아니라", {
    audio: "그 경험이 관심을 만든 것이 아니라 질문을 분명하게 했습니다.",
  }),
  make.listen("ko:nasalization", "합니다", h("¿Cómo suena 합니다?"), [
    ["[함니다]", h("ㅂ ante ㄴ se vuelve ㅁ.")],
    ["[합니다]", h("Así se escribe, no así se dice.")],
    ["[하니다]", h("La consonante no desaparece.")],
  ], 0),
  make.listen("ko:nasalization", "작년", h("¿Cómo suena 작년?"), [
    ["[장년]", h("ㄱ ante ㄴ se vuelve ㅇ.")],
    ["[작년]", h("Es la escritura, no la pronunciación.")],
    ["[자년]", h("La consonante cambia, no se pierde.")],
  ], 0),
  make.listen("ko:nasalization", "감사합니다", h("¿Cómo suena 감사합니다?"), [
    ["[감사함니다]", h("Otra vez ㅂ + ㄴ → [ㅁㄴ].")],
    ["[감사합니다]", h("Es la escritura, no la pronunciación.")],
    ["[감사하니다]", h("La ㅂ se convierte, no se borra.")],
  ], 0),
  make.choice("ko:nasalization", h("¿Por qué ㅂ suena [ㅁ] en 합니다?"), [
    ["뒤에 ㄴ이 와서 비음이 돼요", h("La ㄴ siguiente la vuelve nasal.")],
    ["말을 빨리 해서", h("Pasa siempre, también hablando despacio.")],
    ["사투리라서", h("Es la pronunciación estándar.")],
  ], 0),
  make.dictation("ko:repair", "다시 말씀드리면, 그 경험이 질문을 분명하게 했습니다.", "다시 말씀드리면, 그 경험이 질문을 분명하게 했습니다"),
  make.dictation("ko:nasalization", "작년에 한국어를 배우기 시작했습니다.", "작년에 한국어를 배우기 시작했습니다"),
  make.shadow("ko:repair", "더 정확히 말씀드리면, 그 경험이 관심을 만든 것이 아니라 제가 공부할 문제를 분명하게 했습니다."),
  make.choice("ko:fillers", h("Necesitas unos segundos para pensar. ¿Qué dices?"), [
    ["음, 좋은 질문이네요.", h("Gana tiempo con naturalidad.")],
    ["어어어어…", h("Un «어» largo suena a bloqueo.")],
    ["Pues…", h("Es una muletilla en español.")],
  ], 0),
  make.shadow("ko:fillers", "음, 잠시 생각해 보겠습니다."),
  make.order("ko:repair", ["2024년이", "아니라", "2025년입니다"]),
]);
