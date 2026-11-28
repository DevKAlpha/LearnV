import { h, stageExercises } from "../build";

export default stageExercises({
  language: "ko", skill: "vocabulary", stageId: "ko-vocabulary-05", level: 2,
  concepts: {
    "ko:position-words": {
      q: h("¿Dónde está exactamente respecto al otro lugar?"),
      x: h("Posición: 앞 (delante), 뒤 (detrás), 옆 (al lado), 사이 (entre: A와 B 사이), 건너편 (enfrente, al otro lado)."),
    },
    "ko:directions": {
      q: h("¿La indicación es seguir recto o girar? ¿Hacia qué lado?"),
      x: h("Direcciones: 쭉 가세요 (siga recto), 오른쪽 o 왼쪽으로 도세요 (gire a la derecha o a la izquierda). 돌다 → 도세요."),
    },
    "ko:location-structure": {
      q: h("¿Qué partícula lleva el lugar cuando el verbo es de existencia?"),
      x: h("Estructura: A은/는 B + posición + 에 있어요: 은행은 병원 옆에 있어요. Con 있다 el lugar lleva 에, no 에서."),
    },
  },
}, (make) => [
  make.cloze("ko:position-words", "은행은 우체국과 약국 ___에 있습니다.", "사이"),
  make.cloze("ko:position-words", "편의점은 학교 ___에 있어요. (al lado)", "옆"),
  make.cloze("ko:position-words", "버스 정류장은 은행 ___에 있어요. (enfrente)", ["건너편", "맞은편"]),
  make.cloze("ko:directions", "이 길로 쭉 가서 오른쪽으로 ___. (gire)", ["도세요", "돌아가세요"]),
  make.choice("ko:position-words", h("«La farmacia está detrás del banco.»"), [
    ["약국은 은행 뒤에 있어요.", h("뒤 = detrás.")],
    ["약국은 은행 앞에 있어요.", h("앞 = delante.")],
    ["약국은 은행 옆에 있어요.", h("옆 = al lado.")],
  ], 0),
  make.choice("ko:directions", h("«Gire a la izquierda.»"), [
    ["왼쪽으로 도세요.", h("왼쪽 = izquierda.")],
    ["오른쪽으로 도세요.", h("오른쪽 = derecha.")],
    ["쭉 가세요.", h("쭉 가세요 = siga recto.")],
  ], 0),
  make.match("ko:position-words", h("Une cada palabra con su significado."), [["앞", "delante"], ["뒤", "detrás"], ["옆", "al lado"]]),
  make.transform("ko:location-structure", h("Di que el banco está al lado del hospital (은행 · 병원 · 옆)."), "은행 / 병원 / 옆", ["은행은 병원 옆에 있어요", "은행이 병원 옆에 있어요"]),
  make.spot("ko:location-structure", ["화장실은", "2층", "옆에서", "있어요."], 2, "옆에"),
  make.order("ko:directions", ["이", "길로", "쭉", "가세요"]),
  make.translate("ko:location-structure", "El banco está entre la oficina de correos y la farmacia.", ["은행은 우체국과 약국 사이에 있어요", "은행은 우체국과 약국 사이에 있습니다", "은행이 우체국과 약국 사이에 있어요"]),
  make.cloze("ko:directions", "___으로 가세요. (derecha)", "오른쪽", {
    diagnoses: [{ when: ["왼쪽"], why: h("¿왼쪽 es derecha o izquierda?") }],
  }),
]);
