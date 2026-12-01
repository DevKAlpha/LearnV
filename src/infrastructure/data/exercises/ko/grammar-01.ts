import { h, stageExercises } from "../build";

export default stageExercises({
  language: "ko", skill: "grammar", stageId: "ko-grammar-01", level: 1,
  concepts: {
    "ko:ieyo-yeyo": {
      q: h("¿La última sílaba del nombre tiene consonante final (받침)?"),
      x: h("Tras consonante final, 이에요 (대학생이에요, 가방이에요); tras vocal, 예요 (의사예요, 지수예요)."),
    },
    "ko:ani-eyo": {
      q: h("¿Niegas lo que es algo o alguien? ¿Qué partícula va delante de la negación?"),
      x: h("Negación de «ser»: N이/가 아니에요 (선생님이 아니에요, 커피가 아니에요). Se escribe 아니에요, no «아니예요»."),
    },
    "ko:identity": {
      q: h("¿Presentas quién eres o qué es algo?"),
      x: h("Para presentar: 저는 + nombre, país o profesión + 이에요/예요: 저는 스페인 사람이에요, 저는 회사원이에요."),
    },
  },
}, (make) => [
  make.cloze("ko:ieyo-yeyo", "저는 대학생___.", "이에요", {
    diagnoses: [{ when: ["예요"], why: h("¿«생» tiene consonante final?") }],
  }),
  make.cloze("ko:ieyo-yeyo", "제 친구는 의사___.", "예요", {
    diagnoses: [{ when: ["이에요"], why: h("¿«사» tiene consonante final?") }],
  }),
  make.cloze("ko:ieyo-yeyo", "이것은 제 가방___.", "이에요", {
    diagnoses: [{ when: ["예요"], why: h("¿«방» tiene consonante final?") }],
  }),
  make.cloze("ko:ieyo-yeyo", "제 이름은 지수___.", "예요", {
    diagnoses: [{ when: ["이에요"], why: h("¿«수» tiene consonante final?") }],
  }),
  make.cloze("ko:ani-eyo", "저는 선생님이 ___.", "아니에요", {
    diagnoses: [{ when: ["아니예요"], why: h("¿Cómo se escribe la negación de «ser»?") }],
  }),
  make.cloze("ko:ani-eyo", "이건 커피가 ___. 차예요.", "아니에요"),
  make.choice("ko:ani-eyo", h("¿Qué frase es correcta?"), [
    ["저는 학생이 아니에요.", h("N이 아니에요: forma correcta.")],
    ["저는 학생이 아니예요.", h("Error de ortografía muy común: es 아니에요.")],
    ["저는 학생 아니이에요.", h("La negación no lleva 이에요.")],
  ], 0),
  make.transform("ko:identity", h("Cambia la profesión por 회사원."), "저는 학생이에요.", "저는 회사원이에요"),
  make.transform("ko:ieyo-yeyo", h("Ahora con 가수 (cantante)."), "저는 학생이에요.", "저는 가수예요", {
    diagnoses: [{ when: ["저는 가수이에요"], why: h("¿«수» tiene consonante final?") }],
  }),
  make.spot("ko:ieyo-yeyo", ["제", "동생은", "고등학생예요."], 2, "고등학생이에요"),
  make.order("ko:identity", ["저는", "스페인", "사람이에요"]),
  make.translate("ko:ani-eyo", "No soy profesor, soy estudiante.", ["저는 선생님이 아니에요. 학생이에요", "선생님이 아니에요. 학생이에요", "저는 선생님이 아니고 학생이에요"]),
]);
