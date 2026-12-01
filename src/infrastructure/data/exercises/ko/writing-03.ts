import { h, stageExercises } from "../build";

export default stageExercises({
  language: "ko", skill: "writing", stageId: "ko-writing-03", level: 1,
  concepts: {
    "ko:da-style": {
      q: h("¿Es un texto escrito (redacción, informe) o una conversación?"),
      c: h("¿El verbo es de acción, de estado o un nombre con 이다?"),
      x: h("Estilo escrito -다: acción + ㄴ/는다 (공부한다, 된다), estado + 다 (좋다), nombre + 이다 (기회이다), pasado + 았/었다 (갔다). En redacciones se usa 나 en vez de 저."),
    },
    "ko:formal-sumnida": {
      q: h("¿Es una situación formal: una presentación, un discurso, una entrevista?"),
      x: h("합니다체 para situaciones formales: raíz + 습니다 tras consonante (시작하겠습니다), + ㅂ니다 tras vocal (감사합니다); nombres + 입니다."),
    },
    "ko:written-vocab": {
      q: h("¿La palabra suena coloquial, de conversación, o formal?"),
      x: h("En la escritura formal se evitan los coloquialismos: 근데 → 그러나 o 그런데, 엄청 → 매우, 되게 → 상당히."),
    },
  },
}, (make) => [
  make.transform("ko:da-style", h("Pásalo al estilo escrito -다."), "저는 매일 한국어를 공부해요.", ["나는 매일 한국어를 공부한다", "매일 한국어를 공부한다"], {
    diagnoses: [{ includes: "공부해요", why: h("¿Qué terminación usa el estilo escrito -다 con un verbo de acción?") }],
  }),
  make.transform("ko:da-style", h("Pásalo al estilo escrito -다."), "교환학생 경험은 도움이 돼요.", "교환학생 경험은 도움이 된다"),
  make.transform("ko:da-style", h("Pásalo al estilo escrito -다."), "작년에 한국에 갔어요.", "작년에 한국에 갔다"),
  make.transform("ko:da-style", h("Pásalo al estilo escrito -다."), "그것은 좋은 기회예요.", ["그것은 좋은 기회이다", "그것은 좋은 기회다"]),
  make.cloze("ko:formal-sumnida", "처음 뵙겠습니다. 저는 마리아___.", "입니다", {
    diagnoses: [{ when: ["예요"], why: h("¿Es una presentación formal?") }],
  }),
  make.cloze("ko:formal-sumnida", "그럼 발표를 시작하겠___.", "습니다"),
  make.transform("ko:formal-sumnida", h("Pásalo a 합니다체."), "감사해요.", "감사합니다"),
  make.choice("ko:written-vocab", h("¿Qué conector es propio de un texto escrito formal?"), [
    ["그러나", h("Formal y escrito: «sin embargo».")],
    ["근데", h("Coloquial: se usa al hablar.")],
    ["그래도요", h("Lleva -요: es conversación.")],
  ], 0),
  make.spot("ko:written-vocab", ["이", "제도는", "엄청", "효과적이다."], 2, "매우"),
  make.choice("ko:da-style", h("¿Qué frase está en estilo escrito -다?"), [
    ["유학은 시야를 넓힌다.", h("Verbo de acción + ㄴ다: estilo escrito.")],
    ["유학은 시야를 넓혀요.", h("-요 es estilo de conversación cortés.")],
    ["유학은 시야를 넓혀.", h("Es 반말, no estilo escrito.")],
  ], 0),
  make.order("ko:da-style", ["교환학생", "경험은", "시야를", "넓힌다"]),
  make.translate("ko:formal-sumnida", "Muchas gracias por su ayuda.", ["도와주셔서 감사합니다", "도와주셔서 정말 감사합니다", "도움을 주셔서 감사합니다", "도와주셔서 대단히 감사합니다"]),
]);
