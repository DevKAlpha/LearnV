import { h, stageExercises } from "../build";

export default stageExercises({
  language: "ko", skill: "grammar", stageId: "ko-grammar-06", level: 2,
  concepts: {
    "ko:past-form": {
      q: h("¿La acción ya pasó? ¿La raíz lleva -았- o -었-?"),
      x: h("Pasado: raíz + 았/었어요, con la misma regla de vocales que el presente: 먹었어요, 배웠어요. 하다 → 했어요."),
    },
    "ko:past-contraction": {
      q: h("¿La raíz termina en vocal? ¿Cómo se funde con -았/었-?"),
      x: h("Contracciones: 가 + 았 → 갔어요, 오 + 았 → 왔어요, 보 + 았 → 봤어요, 마시 + 었 → 마셨어요."),
    },
    "ko:time-agreement": {
      q: h("¿La expresión de tiempo es pasada, presente o futura?"),
      x: h("El tiempo del verbo concuerda con la expresión: 어제 o 지난주 + pasado (만났어요); 내일 + futuro (만날 거예요)."),
    },
  },
}, (make) => [
  make.cloze("ko:past-form", "어제 친구를 만나서 같이 점심을 ___. (먹다)", "먹었어요", {
    diagnoses: [{ when: ["먹어요"], why: h("«어제»: ¿la acción es presente o pasada?") }],
  }),
  make.cloze("ko:past-contraction", "지난주에 부산에 ___. (가다)", "갔어요", {
    diagnoses: [{ when: ["가았어요"], why: h("¿Cómo se funde 가 con -았-?") }],
  }),
  make.cloze("ko:past-form", "어제 숙제를 ___. (하다)", "했어요", {
    diagnoses: [{ when: ["하았어요", "해요"], why: h("¿En qué se convierte 하다 en pasado?") }],
  }),
  make.cloze("ko:past-contraction", "주말에 영화를 ___. (보다)", "봤어요"),
  make.cloze("ko:past-contraction", "아침에 커피를 ___. (마시다)", "마셨어요"),
  make.cloze("ko:time-agreement", "___ 도서관에 갔어요.", ["어제", "지난주에", "그저께", "어제는"], {
    diagnoses: [{ when: ["내일"], why: h("¿«내일» concuerda con un verbo en pasado?") }],
  }),
  make.choice("ko:time-agreement", h("¿Qué frase es correcta?"), [
    ["어제 친구를 만났어요.", h("어제 + pasado: concuerdan.")],
    ["어제 친구를 만나요.", h("어제 pide pasado.")],
    ["내일 친구를 만났어요.", h("내일 no va con pasado.")],
  ], 0),
  make.transform("ko:past-form", h("Pásalo a pasado."), "저는 한국어를 배워요.", "저는 한국어를 배웠어요"),
  make.transform("ko:past-form", h("Pásalo a pasado."), "주말에 운동해요.", "주말에 운동했어요"),
  make.spot("ko:time-agreement", ["어제", "친구를", "만나요."], 2, "만났어요"),
  make.order("ko:time-agreement", ["지난주에", "부산에", "갔어요"]),
  make.match("ko:past-contraction", h("Une cada verbo con su pasado."), [["먹다", "먹었어요"], ["오다", "왔어요"], ["하다", "했어요"]]),
]);
