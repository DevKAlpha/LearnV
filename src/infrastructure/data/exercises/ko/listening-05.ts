import { h, stageExercises } from "../build";

const script = "수진 씨, 졸업 축하해요! 고마워요, 민호 씨. 오늘 와 줘서 정말 기뻐요. 이거 작은 선물이에요. 와, 꽃이네요! 정말 예뻐요. 졸업한 후에 뭐 할 거예요? 다음 달부터 은행에서 일할 거예요. 정말 잘됐네요. 축하해요!";

export default stageExercises({
  language: "ko", skill: "listening", stageId: "ko-listening-05", level: 2,
  input: { audio: script, source: h("Minho felicita a Sujin el día de su graduación (diálogo original).") },
  task: {
    prompt: "대화를 한두 문장으로 요약하세요. 무엇을 축하했고, 수진 씨는 앞으로 무엇을 할 건가요?",
    checklist: ["축하한 이유를 씀", "수진 씨의 계획을 씀", "들은 문장을 그대로 베끼지 않음"],
  },
  concepts: {
    "ko:congratulate": {
      q: h("¿Qué celebra la persona y con qué verbo felicita?"),
      x: h("축하하다 = felicitar: 졸업 축하해요, 생일 축하해요. 잘됐네요 reacciona a una buena noticia (¡qué bien!)."),
    },
    "ko:thanks": {
      q: h("¿Por qué da las gracias? ¿Qué hizo la otra persona por ella?"),
      x: h("-아/어 줘서 고마워요 agradece algo que alguien hizo por ti: 와 줘서 (por venir), 도와줘서 (por ayudarme)."),
    },
    "ko:future": {
      q: h("¿La acción ya pasó o va a pasar? ¿Qué terminación lo indica?"),
      x: h("Planes y futuro: raíz + (으)ㄹ 거예요. 일하다 → 일할 거예요; 만나다 → 만날 거예요; con consonante final, 먹다 → 먹을 거예요."),
    },
    "ko:ne": {
      q: h("¿La persona pregunta algo o reacciona a algo que acaba de ver?"),
      x: h("-네요 expresa sorpresa o descubrimiento en el momento: 꽃이네요! (¡anda, son flores!), 잘됐네요 (¡qué bien!). No es una pregunta."),
    },
  },
}, (make) => [
  make.listen("ko:congratulate", undefined, h("¿Qué celebran?"), [
    ["졸업", h("«졸업 축하해요»: la graduación.")],
    ["생일", h("No es un cumpleaños.")],
    ["결혼", h("Nadie se casa.")],
  ], 0),
  make.listen("ko:future", "다음 달부터 은행에서 일할 거예요.", h("¿Qué hará Sujin?"), [
    ["은행에서 일할 거예요", h("Trabajará en un banco desde el mes que viene.")],
    ["대학원에 갈 거예요", h("No habla de seguir estudiando.")],
    ["여행을 갈 거예요", h("No menciona un viaje.")],
  ], 0),
  make.cloze("ko:future", "다음 달부터 은행에서 일할 ___.", "거예요", { audio: "다음 달부터 은행에서 일할 거예요." }),
  make.transform("ko:future", h("Pásalo a futuro con -(으)ㄹ 거예요."), "내일 친구를 만나요.", "내일 친구를 만날 거예요"),
  make.cloze("ko:thanks", "오늘 와 ___ 정말 기뻐요.", "줘서", { audio: "오늘 와 줘서 정말 기뻐요." }),
  make.listen("ko:thanks", "고마워요, 민호 씨. 오늘 와 줘서 정말 기뻐요.", h("¿Por qué está contenta Sujin?"), [
    ["민호 씨가 와 줘서", h("Agradece que Minho haya venido.")],
    ["선물이 비싸서", h("No habla del precio del regalo.")],
    ["시험이 쉬워서", h("No se menciona ningún examen.")],
  ], 0),
  make.listen("ko:ne", "와, 꽃이네요!", h("¿Qué expresa -네요 aquí?"), [
    ["방금 알게 된 것에 대한 감탄", h("Sorpresa al ver el regalo.")],
    ["질문", h("No pregunta nada.")],
    ["명령", h("No da ninguna orden.")],
  ], 0),
  make.dictation("ko:congratulate", "졸업 축하해요!", "졸업 축하해요"),
  make.dictation("ko:ne", "정말 잘됐네요.", "정말 잘됐네요"),
  make.choice("ko:congratulate", h("Un amigo consigue trabajo. ¿Qué le dices?"), [
    ["잘됐네요! 축하해요!", h("Reacciona a la buena noticia y felicita.")],
    ["괜찮아요.", h("Sirve para consolar, no para felicitar.")],
    ["미안해요.", h("Es una disculpa.")],
  ], 0),
  make.order("ko:thanks", ["와", "줘서", "고마워요"]),
  make.match("ko:congratulate", h("Une cada expresión con su significado."), [["축하해요", "¡Felicidades!"], ["고마워요", "Gracias"], ["잘됐네요", "¡Qué bien!"]]),
]);
