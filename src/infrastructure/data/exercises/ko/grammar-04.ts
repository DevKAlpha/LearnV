import { h, stageExercises } from "../build";

export default stageExercises({
  language: "ko", skill: "grammar", stageId: "ko-grammar-04", level: 1,
  concepts: {
    "ko:eseo-action": {
      q: h("¿En ese lugar ocurre una acción, o solo se va o se está allí?"),
      x: h("에서 = lugar donde ocurre una acción (도서관에서 공부해요). El español usa «en» para todo; el coreano distingue 에 y 에서."),
    },
    "ko:e-destination": {
      q: h("¿El verbo indica movimiento hacia un lugar, como ir o venir?"),
      x: h("에 marca el destino con 가다, 오다 y 다니다: 서울에 가요, 학교에 다녀요."),
    },
    "ko:e-existence": {
      q: h("¿El verbo es de existencia: estar, haber o no haber?"),
      x: h("Con 있다 y 없다 el lugar va con 에: 가방 안에 있어요, 집에 없어요. Nunca «집에서 있어요»."),
    },
    "ko:eseo-origin": {
      q: h("¿Indicas de dónde viene algo o alguien?"),
      x: h("에서 también marca el origen: 스페인에서 왔어요 (vengo de España)."),
    },
  },
}, (make) => [
  make.cloze("ko:eseo-action", "친구가 도서관___ 공부해요.", "에서", {
    diagnoses: [{ when: ["에"], why: h("¿Estudiar es una acción que ocurre en ese lugar?") }],
  }),
  make.cloze("ko:e-destination", "저는 내일 서울___ 가요.", "에", {
    diagnoses: [{ when: ["에서"], why: h("¿«Ir» indica una acción en un lugar o un destino?") }],
  }),
  make.cloze("ko:e-existence", "책이 가방 안___ 있어요.", "에", {
    diagnoses: [{ when: ["에서"], why: h("¿Con 있다 se usa 에 o 에서?") }],
  }),
  make.cloze("ko:eseo-action", "학교 식당___ 점심을 먹어요.", "에서"),
  make.cloze("ko:eseo-origin", "저는 스페인___ 왔어요.", "에서", {
    diagnoses: [{ when: ["에"], why: h("¿España es el destino o el origen?") }],
  }),
  make.choice("ko:eseo-action", h("¿Qué frase es correcta?"), [
    ["카페에서 친구를 만나요.", h("Quedar es una acción en el café: 에서.")],
    ["카페에 친구를 만나요.", h("에 sería destino o existencia.")],
    ["카페를 친구를 만나요.", h("El café no es el objeto.")],
  ], 0),
  make.choice("ko:e-existence", h("¿Qué frase es correcta?"), [
    ["집에 있어요.", h("있다 + 에.")],
    ["집에서 있어요.", h("Con 있다 no va 에서.")],
    ["집을 있어요.", h("있다 no lleva objeto.")],
  ], 0),
  make.transform("ko:eseo-action", h("Añade el lugar 공원 con la partícula correcta."), "운동해요.", "공원에서 운동해요"),
  make.transform("ko:e-destination", h("Añade el destino 학교 con la partícula correcta."), "가요.", "학교에 가요"),
  make.spot("ko:eseo-action", ["저는", "도서관에", "공부해요."], 1, "도서관에서"),
  make.order("ko:eseo-action", ["주말에", "공원에서", "산책해요"]),
  make.translate("ko:eseo-action", "Estudio coreano en casa.", ["집에서 한국어를 공부해요", "저는 집에서 한국어를 공부해요"]),
]);
