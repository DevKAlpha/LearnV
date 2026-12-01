import { h, stageExercises } from "../build";

export default stageExercises({
  language: "ko", skill: "writing", stageId: "ko-writing-05", level: 2,
  task: { chunks: ["고 생각한다", "첫째"] },
  concepts: {
    "ko:opinion": {
      q: h("¿Presentas un hecho o tu opinión? ¿Qué falta antes de 생각한다?"),
      x: h("Opinión: frase en -다 + 고 생각한다: 필요하다고 생각한다, 중요하다고 생각한다. Sin 고, la frase queda incompleta."),
    },
    "ko:should": {
      q: h("¿Expresas una obligación o lo que conviene hacer?"),
      x: h("Obligación: raíz + 아야/어야 한다: 맞추다 → 맞춰야 한다, 제공하다 → 제공해야 한다, 지원하다 → 지원해야 한다."),
    },
    "ko:reasons-order": {
      q: h("¿En qué punto del argumento estás: la primera razón, la siguiente o la conclusión?"),
      x: h("Argumento ordenado: 첫째 (primero), 둘째 (segundo), 결론적으로 o 따라서 (en conclusión). Ayuda a seguir tu razonamiento en TOPIK II."),
    },
  },
}, (make) => [
  make.cloze("ko:opinion", "나는 동아리 활동이 필요하___ 생각한다.", "다고"),
  make.transform("ko:opinion", h("Exprésalo como opinión con -다고 생각한다."), "동아리 활동은 중요하다.", ["동아리 활동은 중요하다고 생각한다", "나는 동아리 활동이 중요하다고 생각한다", "나는 동아리 활동은 중요하다고 생각한다"]),
  make.cloze("ko:should", "학생들은 학업과 활동의 균형을 ___ 한다.", "맞춰야", { prompt: h("Completa con 맞추다 en la forma -아야/어야.") }),
  make.transform("ko:should", h("Exprésalo como obligación con -아/어야 한다."), "대학이 정보를 제공한다.", "대학이 정보를 제공해야 한다"),
  make.cloze("ko:reasons-order", "___, 동아리는 협업 능력을 키운다. 둘째, 스트레스를 줄여 준다.", "첫째"),
  make.choice("ko:opinion", h("¿Qué frase da una opinión con su razón?"), [
    ["동아리 활동은 협업을 연습하게 하므로 장려해야 한다고 생각한다.", h("Opinión + razón (-므로).")],
    ["동아리는 재미있다.", h("Una impresión sin argumento.")],
    ["모든 학생이 동아리를 해야 한다. 끝.", h("Opinión sin razón y con un cierre brusco.")],
  ], 0),
  make.spot("ko:opinion", ["나는", "이", "제도가", "필요하다", "생각한다."], 3, "필요하다고"),
  make.order("ko:should", ["대학은", "다양한", "동아리를", "지원해야", "한다"]),
  make.choice("ko:reasons-order", h("¿Qué palabra introduce la segunda razón?"), [
    ["둘째", h("둘째 = en segundo lugar.")],
    ["첫째", h("Introduce la primera razón.")],
    ["결론적으로", h("Introduce la conclusión.")],
  ], 0),
  make.cloze("ko:reasons-order", "___ 동아리 활동은 학업과 균형을 이루는 범위에서 장려해야 한다.", ["결론적으로", "따라서", "그러므로"], { prompt: h("Completa con un conector de conclusión.") }),
  make.translate("ko:opinion", "Creo que estudiar en el extranjero es útil.", [
    "유학은 유용하다고 생각해요", "유학이 유용하다고 생각해요", "저는 유학이 유용하다고 생각해요", "저는 유학은 유용하다고 생각해요",
    "유학은 유용하다고 생각한다", "나는 유학이 유용하다고 생각한다", "해외에서 공부하는 것은 유용하다고 생각해요", "해외에서 공부하는 것이 유용하다고 생각해요",
  ]),
  make.transform("ko:should", h("Exprésalo como obligación con -아/어야 한다."), "학생들이 시간을 관리한다.", ["학생들이 시간을 관리해야 한다", "학생들은 시간을 관리해야 한다"]),
]);
