import { h, stageExercises } from "../build";

export default stageExercises({
  language: "ko", skill: "grammar", stageId: "ko-grammar-02", level: 1,
  concepts: {
    "ko:new-info-ga": {
      q: h("¿La palabra responde a «quién» o presenta algo nuevo en la conversación?"),
      x: h("Para responder a 누가 (¿quién?) o presentar algo nuevo se usa 이/가: 민지가 공부해요. 저 + 가 = 제가."),
    },
    "ko:topic-contrast": {
      q: h("¿Hablas del tema ya conocido, o lo contrastas con otra persona o cosa?"),
      x: h("은/는 marca el tema conocido o un contraste: 저는 커피를 좋아해요. 동생은 차를 좋아해요."),
    },
    "ko:particle-form": {
      q: h("¿La palabra anterior termina en consonante final (받침)?"),
      x: h("Tras consonante final: 이 y 은 (선생님이, 가방이). Tras vocal: 가 y 는 (민지가, 친구는)."),
    },
  },
}, (make) => [
  make.cloze("ko:new-info-ga", "가: 누가 한국어를 공부해요? 나: 민지___ 공부해요.", "가", {
    diagnoses: [{ when: ["는"], why: h("¿Responde a «quién» con información nueva o habla de un tema ya conocido?") }],
  }),
  make.cloze("ko:particle-form", "가: 누가 왔어요? 나: 선생님___ 오셨어요.", "이", {
    diagnoses: [{ when: ["가"], why: h("¿«님» tiene consonante final?") }],
  }),
  make.cloze("ko:topic-contrast", "저는 커피를 좋아해요. 동생___ 차를 좋아해요.", "은", {
    diagnoses: [{ when: ["이"], why: h("¿Presentas a alguien nuevo o lo contrastas contigo?") }],
  }),
  make.cloze("ko:topic-contrast", "저는 한국 사람이에요. 제 친구___ 스페인 사람이에요.", "는", {
    diagnoses: [{ when: ["가"], why: h("¿Presentas a alguien nuevo o lo contrastas contigo?") }],
  }),
  make.cloze("ko:particle-form", "가방___ 어디에 있어요?", ["이", "은"], {
    diagnoses: [{ when: ["가", "는"], why: h("¿«방» tiene consonante final?") }],
  }),
  make.choice("ko:new-info-ga", h("Respondes a «¿Quién lo hizo?»: «Lo hice yo». ¿Qué forma usas?"), [
    ["제가 했어요.", h("Respuesta a 누가: 저 + 가 = 제가.")],
    ["저는 했어요.", h("는 marca tema o contraste, no la respuesta a «quién».")],
    ["저를 했어요.", h("를 marca el objeto.")],
  ], 0),
  make.choice("ko:topic-contrast", h("Contraste: «A mí me gusta el té (a mi hermano, no)». ¿Qué frase usas?"), [
    ["저는 차를 좋아해요.", h("는 marca el contraste.")],
    ["제가 차를 좋아해요.", h("가 subraya quién, no contrasta.")],
    ["저를 차를 좋아해요.", h("Dos objetos: no funciona.")],
  ], 0),
  make.transform("ko:new-info-ga", h("Responde a «누가 한국어를 가르쳐요?» con 김 선생님."), "누가 한국어를 가르쳐요?", ["김 선생님이 가르쳐요", "김 선생님이 한국어를 가르쳐요"]),
  make.spot("ko:new-info-ga", ["누가", "왔어요?", "민지는", "왔어요."], 2, "민지가"),
  make.match("ko:topic-contrast", h("Une cada frase con la partícula que usa."), [["누가 왔어요? — 민지가 왔어요.", "이/가"], ["저는 학생이에요.", "은/는 (tema)"], ["커피는 좋아요. 차는 싫어요.", "은/는 (contraste)"]]),
  make.order("ko:new-info-ga", ["누가", "한국어를", "공부해요"]),
  make.translate("ko:new-info-ga", "Vino Jisu. (respuesta a «¿quién vino?»)", ["지수가 왔어요", "지수 씨가 왔어요"]),
]);
