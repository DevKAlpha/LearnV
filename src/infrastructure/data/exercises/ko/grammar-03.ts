import { h, stageExercises } from "../build";

export default stageExercises({
  language: "ko", skill: "grammar", stageId: "ko-grammar-03", level: 1,
  concepts: {
    "ko:object-particle": {
      q: h("¿La palabra delante de la partícula termina en consonante final?"),
      x: h("Objeto directo: 을 tras consonante final (책을, 사진을), 를 tras vocal (커피를, 영화를, 주스를)."),
    },
    "ko:transitive": {
      q: h("¿El verbo es una acción sobre algo o describe un estado?"),
      x: h("좋아하다 (gustar, verbo de acción) lleva objeto con 을/를: 김치를 좋아해요. 좋다 (adjetivo) lleva 이/가: 김치가 좋아요."),
    },
    "ko:object-question": {
      q: h("¿Qué palabra interrogativa pregunta por el objeto de la acción?"),
      x: h("Para preguntar «¿qué?» como objeto: 무엇을, y al hablar 뭘 o 뭐: 주말에 뭐 해요?"),
    },
  },
}, (make) => [
  make.cloze("ko:object-particle", "저는 매일 한국어 책___ 읽어요.", "을", {
    diagnoses: [{ when: ["를"], why: h("¿«책» tiene consonante final?") }],
  }),
  make.cloze("ko:object-particle", "아침에 커피___ 마셔요.", "를", {
    diagnoses: [{ when: ["을"], why: h("¿«피» tiene consonante final?") }],
  }),
  make.cloze("ko:object-particle", "친구가 사진___ 찍어요.", "을"),
  make.cloze("ko:object-particle", "주말에 영화___ 봐요.", "를"),
  make.cloze("ko:object-question", "주말에 ___ 해요?", ["뭐", "뭘", "무엇을"]),
  make.choice("ko:transitive", h("Quieres decir «Me gusta el kimchi» con 좋아하다. ¿Qué frase es correcta?"), [
    ["저는 김치를 좋아해요.", h("좋아하다 lleva objeto con 을/를.")],
    ["저는 김치에 좋아해요.", h("에 marca lugar o tiempo, no el objeto.")],
    ["저는 김치를 좋아요.", h("좋다 es adjetivo: no lleva objeto.")],
  ], 0),
  make.choice("ko:transitive", h("Con 좋다 (adjetivo), ¿qué partícula lleva lo que gusta?"), [
    ["김치가 좋아요.", h("좋다 lleva 이/가.")],
    ["김치를 좋아요.", h("Con un adjetivo no hay objeto con 를.")],
    ["김치에 좋아요.", h("에 cambia el sentido: «es bueno para».")],
  ], 0),
  make.transform("ko:transitive", h("Dilo con 좋아하다."), "저는 음악이 좋아요.", "저는 음악을 좋아해요"),
  make.spot("ko:object-particle", ["저는", "물을", "마셔요.", "동생은", "주스을", "마셔요."], 4, "주스를"),
  make.order("ko:object-particle", ["저는", "한국어를", "배워요"]),
  make.translate("ko:transitive", "Leo un libro en la biblioteca.", ["도서관에서 책을 읽어요", "저는 도서관에서 책을 읽어요"]),
  make.match("ko:transitive", h("Une cada verbo con su significado."), [["읽다", "leer"], ["마시다", "beber"], ["찍다", "hacer (fotos)"]]),
]);
