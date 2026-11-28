import { h, stageExercises } from "../build";

export default stageExercises({
  language: "ko", skill: "vocabulary", stageId: "ko-vocabulary-04", level: 1,
  concepts: {
    "ko:counters-food": {
      q: h("¿Qué se cuenta: un plato, una bebida en vaso, una botella o raciones?"),
      x: h("Contadores: 그릇 (plato o cuenco), 잔 (vaso, taza), 병 (botella), 인분 (ración, con números sinocoreanos: 이 인분). Delante del contador: 한, 두, 세."),
    },
    "ko:ordering": {
      q: h("¿Cómo se pide algo de forma cortés en un restaurante?"),
      x: h("Para pedir: producto + número + contador + 주세요: 콜라 한 병 주세요. Varias cosas: 하고 (김치찌개 하나하고 물)."),
    },
    "ko:taste": {
      q: h("¿Qué sabor describe: picante, salado o dulce?"),
      x: h("Sabores: 맵다 → 매워요 (picante), 짜다 → 짜요 (salado), 달다 → 달아요 (dulce)."),
    },
  },
}, (make) => [
  make.cloze("ko:counters-food", "식당에서 비빔밥 두 ___ 주문했어요.", "그릇", {
    diagnoses: [{ when: ["잔"], why: h("¿Es una bebida o un plato?") }],
  }),
  make.cloze("ko:counters-food", "커피 한 ___ 주세요.", "잔"),
  make.cloze("ko:counters-food", "물 한 ___ 주세요. (botella)", "병"),
  make.cloze("ko:counters-food", "삼겹살 이 ___ 주세요. (raciones)", "인분"),
  make.choice("ko:counters-food", h("¿Qué frase es correcta?"), [
    ["비빔밥 두 그릇 주세요.", h("둘 se acorta a 두 delante del contador.")],
    ["비빔밥 둘 그릇 주세요.", h("Delante de un contador, 둘 → 두.")],
    ["비빔밥 이 그릇 주세요.", h("그릇 va con números nativos.")],
  ], 0),
  make.choice("ko:taste", h("El plato tiene mucho chile."), [
    ["매워요", h("맵다: picante.")],
    ["짜요", h("짜다: salado.")],
    ["달아요", h("달다: dulce.")],
  ], 0),
  make.match("ko:taste", h("Une cada sabor con su significado."), [["맵다", "picante"], ["짜다", "salado"], ["달다", "dulce"]]),
  make.transform("ko:ordering", h("Pídelo con 주세요."), "콜라 한 병.", "콜라 한 병 주세요"),
  make.spot("ko:counters-food", ["커피", "하나", "잔", "주세요."], 1, "한"),
  make.order("ko:ordering", ["김치찌개", "하나하고", "물", "주세요"]),
  make.translate("ko:ordering", "Dos cafés, por favor.", ["커피 두 잔 주세요", "커피 두 잔 부탁해요", "커피 두 잔 부탁합니다"]),
  make.cloze("ko:taste", "이 떡볶이는 너무 ___. 물 주세요.", "매워요", {
    diagnoses: [{ when: ["맵어요"], why: h("¿Qué le pasa a la ㅂ final de 맵다 ante -어요?") }],
  }),
]);
