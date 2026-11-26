import { h, stageExercises } from "../build";

export default stageExercises({
  language: "ko", skill: "writing", stageId: "ko-writing-06", level: 2,
  task: { chunks: ["면", "는 것이"] },
  concepts: {
    "ko:myeon": {
      q: h("¿La primera parte es una condición («si…») o una causa («porque…»)?"),
      x: h("-(으)면 = si (condición): 제공하면, 만나면, 있으면. -아서/어서 da una causa real y -지만 contrasta."),
    },
    "ko:gi-difficulty": {
      q: h("¿Hablas de lo difícil o fácil que es hacer algo? ¿Qué forma toma el verbo delante?"),
      x: h("Raíz + 기 어렵다 o 기 쉽다 = es difícil o fácil de…: 찾기 어렵다, 준비하기 어렵다. Con -는 delante («쓰는 어렵다») la frase es incorrecta."),
    },
    "ko:neun-geot": {
      q: h("¿Necesitas convertir una acción en un nombre para decir que es necesaria o buena?"),
      x: h("Raíz + 는 것 convierte la acción en un nombre: 연결해 주는 것이 필요하다, 모으는 것이 좋다. Así se proponen soluciones en estilo escrito."),
    },
  },
}, (make) => [
  make.cloze("ko:myeon", "대학이 다국어 안내를 제공하___ 혼란이 줄어든다.", "면"),
  make.transform("ko:myeon", h("Une las dos frases con -(으)면."), "멘토를 만나요. 적응이 쉬워요.", "멘토를 만나면 적응이 쉬워요"),
  make.cloze("ko:gi-difficulty", "처음에는 정보를 찾___ 어렵다.", "기"),
  make.transform("ko:gi-difficulty", h("Exprésalo con -기 어렵다."), "혼자 서류를 준비하는 것은 어렵다.", ["혼자 서류를 준비하기 어렵다", "혼자 서류를 준비하기가 어렵다"]),
  make.cloze("ko:neun-geot", "유학생에게 멘토를 연결해 주는 ___이 필요하다.", "것"),
  make.choice("ko:neun-geot", h("¿Qué frase propone una solución concreta?"), [
    ["대학이 첫 주에 다국어 안내서를 제공하는 것이 필요하다.", h("Quién, cuándo y qué: una propuesta concreta.")],
    ["유학생은 힘들다.", h("Describe el problema, no propone nada.")],
    ["대학이 더 잘해야 한다.", h("Demasiado vago: no dice qué hacer.")],
  ], 0),
  make.spot("ko:gi-difficulty", ["한국어로", "서류를", "쓰는", "어렵다."], 2, "쓰기"),
  make.order("ko:myeon", ["안내를", "받으면", "적응이", "쉬워진다"]),
  make.translate("ko:myeon", "Si hay un mentor, la adaptación es más fácil.", ["멘토가 있으면 적응이 더 쉬워요", "멘토가 있으면 적응이 쉬워요", "멘토가 있으면 적응이 더 쉽다", "멘토가 있으면 적응이 쉽다"]),
  make.cloze("ko:neun-geot", "문제를 해결하려면 정보를 한곳에 모으는 것이 ___.", ["좋다", "필요하다", "중요하다"]),
  make.choice("ko:myeon", h("¿Qué frase expresa una condición?"), [
    ["안내가 있으면 덜 불안하다.", h("-(으)면: si hay información.")],
    ["안내가 있어서 덜 불안하다.", h("-어서 da una causa: porque la hay.")],
    ["안내가 있지만 불안하다.", h("-지만 contrasta.")],
  ], 0),
  make.transform("ko:neun-geot", h("Convierte la acción en nombre con -는 것이 중요하다."), "정보를 빨리 찾아요.", ["정보를 빨리 찾는 것이 중요하다", "정보를 빨리 찾는 것이 중요해요"]),
]);
