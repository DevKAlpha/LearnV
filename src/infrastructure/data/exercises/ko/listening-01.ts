import { h, stageExercises } from "../build";

const script = "오늘 아침에 민수는 안경을 찾았어요. 책상 위에 없었어요. 가방 안에도 없었어요. 민수는 늦었기 때문에 조금 걱정했어요. 그때 동생이 웃으면서 말했어요. 오빠, 안경이 머리 위에 있어! 민수도 웃었어요. 그리고 학교에 갔어요.";

export default stageExercises({
  language: "ko", skill: "listening", stageId: "ko-listening-01", level: 1,
  input: { audio: script, source: h("Una historia corta de nivel inicial: Minsu busca sus gafas.") },
  task: {
    prompt: "들은 이야기를 한두 문장으로 요약하세요. 민수는 무엇을 찾았고, 그것은 어디에 있었나요?",
    checklist: ["중심 내용을 먼저 씀", "장소 표현을 하나 사용함", "들은 문장을 그대로 베끼지 않음"],
  },
  concepts: {
    "ko:gist": {
      q: h("¿Qué busca el personaje durante toda la historia y qué pasa al final?"),
      x: h("La idea principal recoge el problema y su solución: Minsu busca sus gafas y las tenía en la cabeza. Un detalle (el colegio, el escritorio) no es el tema."),
    },
    "ko:location": {
      q: h("¿Qué palabra de lugar oíste justo antes de la partícula de lugar?"),
      x: h("Lugar = nombre + palabra de posición + 에: 책상 위에 (encima de la mesa), 가방 안에 (dentro de la mochila), 의자 아래에 (debajo de la silla)."),
    },
    "ko:past-polite": {
      q: h("¿La acción pasó antes de ahora? ¿Qué terminación de pasado oíste?"),
      x: h("Pasado cortés: raíz + 았/었어요. 가다 → 갔어요, 웃다 → 웃었어요, 하다 → 했어요. Si la acción ya terminó, no uses el presente 해요."),
    },
  },
}, (make) => [
  make.listen("ko:gist", undefined, h("¿De qué trata la historia?"), [
    ["민수가 안경을 찾는 이야기", h("Sí: busca las gafas de principio a fin.")],
    ["민수가 학교에서 시험을 보는 이야기", h("Solo va al colegio al final; no hay examen.")],
    ["동생이 안경을 사는 이야기", h("Nadie compra gafas: la hermana las encuentra.")],
  ], 0),
  make.listen("ko:location", "책상 위에 없었어요. 가방 안에도 없었어요.", h("¿Dónde buscó primero?"), [
    ["책상 위", h("Es el primer lugar que nombra.")],
    ["가방 안", h("La mochila es el segundo lugar.")],
    ["머리 위", h("Ahí estaban, pero no buscó allí.")],
  ], 0),
  make.listen("ko:location", "오빠, 안경이 머리 위에 있어!", h("¿Dónde estaban las gafas?"), [
    ["머리 위", h("«머리 위에 있어»: encima de la cabeza.")],
    ["책상 위", h("Ahí buscó y no estaban.")],
    ["가방 안", h("Tampoco estaban en la mochila.")],
  ], 0),
  make.dictation("ko:past-polite", "학교에 갔어요.", "학교에 갔어요"),
  make.dictation("ko:location", "가방 안에도 없었어요.", "가방 안에도 없었어요"),
  make.cloze("ko:location", "안경이 머리 ___에 있어요.", "위", { audio: "안경이 머리 위에 있어요." }),
  make.cloze("ko:past-polite", "민수는 조금 걱정___.", "했어요", {
    audio: "민수는 조금 걱정했어요.",
    diagnoses: [{ when: ["해요"], why: h("¿Pasa ahora o pasó esta mañana?") }],
  }),
  make.order("ko:past-polite", ["그리고", "학교에", "갔어요"]),
  make.listen("ko:gist", "민수는 늦었기 때문에 조금 걱정했어요.", h("¿Por qué estaba preocupado Minsu?"), [
    ["늦었기 때문에", h("Llegaba tarde: es la razón que da.")],
    ["안경이 비쌌기 때문에", h("No se habla del precio.")],
    ["동생이 아팠기 때문에", h("La hermana está bien: se ríe.")],
  ], 0),
  make.match("ko:location", h("Une cada palabra de posición con su significado."), [["위", "encima"], ["안", "dentro"], ["아래", "debajo"]]),
  make.listen("ko:gist", "민수도 웃었어요.", h("¿Cómo termina la historia?"), [
    ["두 사람이 웃어요", h("Los dos se ríen y Minsu se va al colegio.")],
    ["민수가 화가 나요", h("Minsu se ríe, no se enfada.")],
    ["민수가 집에 있어요", h("Al final se va al colegio.")],
  ], 0),
  make.dictation("ko:gist", "오늘 아침에 민수는 안경을 찾았어요.", "오늘 아침에 민수는 안경을 찾았어요"),
]);
