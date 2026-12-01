import { h, stageExercises } from "../build";

export default stageExercises({
  language: "ko", skill: "writing", stageId: "ko-writing-02", level: 1,
  task: { chunks: ["기 때문에", "따라서"] },
  concepts: {
    "ko:gi-ttaemune": {
      q: h("¿La primera parte es la razón de la segunda? ¿Cómo se une a la raíz del verbo?"),
      x: h("Raíz + 기 때문에 = porque, una razón explícita y frecuente en la escritura: 오기 때문에, 있기 때문에. Con nombres: 학생이기 때문에."),
    },
    "ko:ttaraseo": {
      q: h("¿La frase nueva es la conclusión lógica de la anterior? ¿Es un texto formal?"),
      x: h("따라서 y 그러므로 abren una frase que concluye la anterior en registro escrito. 그래서 es más oral; 근데 y 그니까 son coloquiales."),
    },
    "ko:aseo": {
      q: h("¿La segunda parte es una orden, una invitación o una disculpa?"),
      x: h("-아서/어서 da la razón, pero no va con órdenes ni invitaciones (-세요, -읍시다): ahí se usa -(으)니까. Para disculparse es lo natural: 늦어서 죄송합니다."),
    },
  },
}, (make) => [
  make.cloze("ko:gi-ttaemune", "봉사 활동은 지식을 사회와 연결할 수 있___ 필요하다.", "기 때문에"),
  make.transform("ko:gi-ttaemune", h("Une las dos frases con -기 때문에."), "비가 와요. 집에 있어요.", "비가 오기 때문에 집에 있어요"),
  make.transform("ko:gi-ttaemune", h("Une las dos frases con -기 때문에."), "시험이 있어요. 도서관에 가요.", "시험이 있기 때문에 도서관에 가요"),
  make.cloze("ko:ttaraseo", "참여율이 낮다. ___ 대학이 홍보를 늘려야 한다.", ["따라서", "그러므로"], {
    prompt: h("Completa con un conector formal de consecuencia."),
    diagnoses: [{ when: ["그래서"], why: h("¿En un texto escrito formal, qué conector de consecuencia es más adecuado?") }],
  }),
  make.choice("ko:aseo", h("¿Qué frase es correcta?"), [
    ["늦어서 죄송합니다.", h("-어서 + disculpa: lo natural.")],
    ["늦어서 빨리 오세요.", h("-어서 no va con órdenes (-세요): usa -(으)니까.")],
    ["늦기 때문에 죄송합니다.", h("Con disculpas suena forzado; se usa -어서.")],
  ], 0),
  make.cloze("ko:aseo", "길이 ___ 늦었어요.", "막혀서", { prompt: h("Completa con 막히다 en la forma -아서/어서.") }),
  make.spot("ko:aseo", ["시간이", "없어서", "내일", "만납시다."], 1, "없으니까"),
  make.order("ko:gi-ttaemune", ["바쁘기", "때문에", "전화를", "못", "했어요"]),
  make.translate("ko:gi-ttaemune", "Como hace frío, me pongo el abrigo.", ["추워서 코트를 입어요", "춥기 때문에 코트를 입어요", "추워서 외투를 입어요", "춥기 때문에 외투를 입어요"]),
  make.cloze("ko:ttaraseo", "학생들이 정보를 찾기 어렵다. ___ 다국어 안내가 필요하다.", ["따라서", "그러므로"], { prompt: h("Completa con un conector formal de consecuencia.") }),
  make.choice("ko:ttaraseo", h("¿Qué conector encaja en un texto académico para decir «por lo tanto»?"), [
    ["따라서", h("Formal y escrito.")],
    ["근데", h("Coloquial; además significa «pero / y».")],
    ["그니까", h("Coloquial, propio de la conversación.")],
  ], 0),
  make.transform("ko:ttaraseo", h("Reescríbelo en dos frases, con 따라서 al principio de la segunda."), "비용이 높아서 참가자가 적다.", "비용이 높다. 따라서 참가자가 적다"),
]);
