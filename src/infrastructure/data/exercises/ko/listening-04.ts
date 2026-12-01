import { h, stageExercises } from "../build";

const script = "요즘 저는 조용한 음악을 자주 들어요. 고등학생 때는 빠른 노래를 좋아했어요. 하지만 대학교에 들어간 후에 취향이 바뀌었어요. 지금은 커피를 마시면서 피아노 음악을 들어요. 옷도 예전에는 밝은 색을 입었지만, 요즘은 편한 옷을 좋아해요. 변한 것도 있지만, 저는 지금의 제가 좋아요.";

export default stageExercises({
  language: "ko", skill: "listening", stageId: "ko-listening-04", level: 1,
  input: { audio: script, source: h("Una persona cuenta con calma cómo han cambiado sus gustos (texto original).") },
  task: {
    prompt: "화자의 변화를 한두 문장으로 요약하세요. 예전과 지금은 어떻게 다른가요?",
    checklist: ["예전과 지금을 모두 씀", "변화를 하나 이상 씀", "들은 문장을 그대로 베끼지 않음"],
  },
  concepts: {
    "ko:gist": {
      q: h("¿Qué cambió en la vida de la persona y cómo se siente ahora?"),
      x: h("La idea principal es el cambio de gustos (música, ropa) y que la persona está contenta con quién es ahora."),
    },
    "ko:past-vs-now": {
      q: h("¿La frase habla de antes o de ahora? ¿Qué palabra de tiempo la acompaña?"),
      x: h("예전에는 o 고등학생 때는 + pasado (좋아했어요) cuentan cómo era antes; 요즘은 o 지금은 + presente (들어요) cuentan cómo es ahora."),
    },
    "ko:jiman": {
      q: h("¿Las dos partes de la frase dicen cosas que se oponen?"),
      x: h("-지만 une dos ideas que contrastan: raíz + 지만 (입었지만, 좋아했지만). 하지만 hace lo mismo al principio de una frase nueva."),
    },
    "ko:myeonseo": {
      q: h("¿Las dos acciones pasan al mismo tiempo o una después de la otra?"),
      x: h("-(으)면서 = mientras, a la vez: 마시면서 들어요 (escucha mientras bebe). -고 encadena acciones una tras otra."),
    },
  },
}, (make) => [
  make.listen("ko:gist", undefined, h("¿De qué habla la persona?"), [
    ["자신의 취향이 어떻게 바뀌었는지", h("Cuenta cómo cambiaron sus gustos.")],
    ["좋아하는 가수의 콘서트", h("No habla de un concierto.")],
    ["대학교 수업 시간표", h("La universidad solo marca cuándo cambió.")],
  ], 0),
  make.listen("ko:past-vs-now", "고등학생 때는 빠른 노래를 좋아했어요.", h("¿Qué música le gustaba en el instituto?"), [
    ["빠른 노래", h("«빠른 노래를 좋아했어요».")],
    ["조용한 음악", h("Eso le gusta ahora.")],
    ["피아노 음악", h("Lo escucha ahora, con café.")],
  ], 0),
  make.listen("ko:myeonseo", "지금은 커피를 마시면서 피아노 음악을 들어요.", h("¿Qué hace mientras escucha piano?"), [
    ["커피를 마셔요", h("«마시면서»: mientras bebe café.")],
    ["공부해요", h("No dice que estudie.")],
    ["운동해요", h("No habla de deporte.")],
  ], 0),
  make.cloze("ko:jiman", "예전에는 밝은 색을 입었___, 요즘은 편한 옷을 좋아해요.", "지만", { audio: "예전에는 밝은 색을 입었지만, 요즘은 편한 옷을 좋아해요." }),
  make.cloze("ko:myeonseo", "커피를 마시___ 음악을 들어요.", "면서", {
    audio: "커피를 마시면서 음악을 들어요.",
    diagnoses: [{ when: ["고"], why: h("¿Las dos acciones pasan a la vez o una después de otra?") }],
  }),
  make.transform("ko:jiman", h("Une las dos frases con -지만."), "빠른 노래를 좋아했어요. 지금은 조용한 음악을 좋아해요.", "빠른 노래를 좋아했지만 지금은 조용한 음악을 좋아해요"),
  make.dictation("ko:past-vs-now", "취향이 바뀌었어요.", "취향이 바뀌었어요"),
  make.dictation("ko:gist", "저는 지금의 제가 좋아요.", "저는 지금의 제가 좋아요"),
  make.order("ko:past-vs-now", ["요즘", "저는", "조용한", "음악을", "들어요"]),
  make.choice("ko:past-vs-now", h("¿Qué expresión significa «antes, en otra época»?"), [
    ["예전에는", h("예전 = antes, en otro tiempo.")],
    ["요즘은", h("요즘 = estos días, ahora.")],
    ["지금은", h("지금 = ahora mismo.")],
  ], 0),
  make.match("ko:myeonseo", h("Une cada terminación con su sentido."), [["-면서", "mientras"], ["-지만", "pero"], ["-고", "y luego"]]),
  make.listen("ko:gist", "변한 것도 있지만, 저는 지금의 제가 좋아요.", h("¿Cómo se siente con su cambio?"), [
    ["지금의 자신을 좋아해요", h("«지금의 제가 좋아요».")],
    ["예전이 더 좋았어요", h("No echa de menos el pasado.")],
    ["슬퍼요", h("Habla con calma y contenta.")],
  ], 0),
]);
