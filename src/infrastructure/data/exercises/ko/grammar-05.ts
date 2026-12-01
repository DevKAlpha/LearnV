import { h, stageExercises } from "../build";

export default stageExercises({
  language: "ko", skill: "grammar", stageId: "ko-grammar-05", level: 2,
  concepts: {
    "ko:a-eo": {
      q: h("¿Cuál es la última vocal de la raíz: ㅏ, ㅗ u otra?"),
      x: h("Raíz con última vocal ㅏ u ㅗ → -아요 (살아요); con cualquier otra → -어요 (먹어요, 읽어요)."),
    },
    "ko:contraction": {
      q: h("¿La raíz termina en vocal? ¿Se funden las vocales?"),
      x: h("Si la raíz acaba en vocal, se contrae: 가 + 아요 → 가요, 오 + 아요 → 와요, 보 + 아요 → 봐요, 마시 + 어요 → 마셔요, 배우 + 어요 → 배워요."),
    },
    "ko:hada": {
      q: h("¿El verbo termina en la sílaba que siempre cambia de la misma forma?"),
      x: h("Todo verbo en 하다 pasa a 해요: 공부하다 → 공부해요, 운동하다 → 운동해요."),
    },
  },
}, (make) => [
  make.cloze("ko:a-eo", "매일 아침 빵을 ___. (먹다)", "먹어요", {
    diagnoses: [{ when: ["먹아요"], why: h("¿La última vocal de 먹 es ㅏ u ㅗ?") }],
  }),
  make.cloze("ko:contraction", "학교에 ___. (가다)", "가요", {
    diagnoses: [{ when: ["가아요"], why: h("¿Qué pasa cuando la raíz termina en ㅏ y le sigue -아요?") }],
  }),
  make.cloze("ko:a-eo", "서울에 ___. (살다)", "살아요", {
    diagnoses: [{ when: ["살어요"], why: h("¿La última vocal de 살 es ㅏ?") }],
  }),
  make.cloze("ko:contraction", "물을 ___. (마시다)", "마셔요", {
    diagnoses: [{ when: ["마시어요", "마시요"], why: h("¿Cómo se funden ㅣ y -어요?") }],
  }),
  make.cloze("ko:hada", "도서관에서 ___. (공부하다)", "공부해요", {
    diagnoses: [{ when: ["공부하아요", "공부하요"], why: h("¿En qué se convierte siempre 하다?") }],
  }),
  make.cloze("ko:contraction", "친구가 ___. (오다)", "와요"),
  make.choice("ko:a-eo", h("¿Por qué 먹다 da 먹어요 y no 먹아요?"), [
    ["마지막 모음이 ㅓ라서 -어요", h("Solo ㅏ y ㅗ llevan -아요.")],
    ["받침이 있어서 항상 -아요", h("La consonante final no decide: decide la vocal.")],
    ["모든 동사는 -어요", h("살아요 o 봐요 llevan -아요.")],
  ], 0),
  make.match("ko:contraction", h("Une cada verbo con su presente."), [["가다", "가요"], ["보다", "봐요"], ["하다", "해요"]]),
  make.transform("ko:contraction", h("Pásalo a 해요체."), "저는 한국어를 배우다.", "저는 한국어를 배워요"),
  make.spot("ko:hada", ["저는", "매일", "운동하요."], 2, "운동해요"),
  make.order("ko:a-eo", ["저는", "주말에", "책을", "읽어요"]),
  make.translate("ko:hada", "Vivo en Seúl y estudio coreano.", ["서울에 살고 한국어를 공부해요", "저는 서울에 살고 한국어를 공부해요", "저는 서울에 살아요. 그리고 한국어를 공부해요"]),
]);
