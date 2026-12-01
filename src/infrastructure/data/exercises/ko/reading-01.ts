import { h, stageExercises } from "../build";

export default stageExercises({
  language: "ko", skill: "reading", stageId: "ko-reading-01", level: 1,
  concepts: {
    "ko:scan-detail": {
      q: h("¿Qué acción concreta pide o anuncia el cartel?"),
      x: h("En carteles y avisos, busca el verbo final: indica la acción que se pide. 금지 al final significa «prohibido»."),
    },
    "ko:sign-requests": {
      q: h("¿El cartel pide hacer algo o pide no hacerlo?"),
      x: h("Petición: -(으)세요 o -아/어 주세요 (바꿔 주세요). Prohibición: -지 마세요 (찍지 마세요). En carteles, 금지 = prohibido."),
    },
    "ko:sign-places": {
      q: h("¿Qué palabra de lugar o de dirección aparece en el cartel?"),
      x: h("Lugares y direcciones frecuentes: 출구 (salida), 입구 (entrada), 화장실 (baño), 오른쪽 (derecha), 왼쪽 (izquierda)."),
    },
  },
}, (make) => [
  make.choice("ko:scan-detail", h("¿Qué pide el cartel?"), [
    ["휴대 전화를 진동으로 바꾸세요", h("«진동으로 바꿔 주세요»: poner el móvil en vibración.")],
    ["휴대 전화를 끄고 나가세요", h("No pide apagarlo ni salir.")],
    ["휴대 전화를 사세요", h("No es un anuncio de venta.")],
  ], 0, { passage: "도서관 안에서는 휴대 전화를 진동으로 바꿔 주세요." }),
  make.choice("ko:sign-requests", h("¿Qué prohíbe el cartel?"), [
    ["사진 찍기", h("«찍지 마세요»: no hagas fotos.")],
    ["들어가기", h("Se puede entrar; no se puede fotografiar.")],
    ["앉기", h("No habla de sentarse.")],
  ], 0, { passage: "여기에서 사진을 찍지 마세요." }),
  make.choice("ko:scan-detail", h("¿Qué significa el cartel?"), [
    ["음식을 가지고 들어가면 안 됩니다", h("반입 금지: prohibido entrar con comida.")],
    ["음식을 파는 곳입니다", h("금지 no anuncia una venta.")],
    ["음식이 무료입니다", h("No habla de precio.")],
  ], 0, { passage: "음식물 반입 금지" }),
  make.choice("ko:sign-places", h("¿Dónde está la salida?"), [
    ["오른쪽", h("«오른쪽에 있습니다»: a la derecha.")],
    ["왼쪽", h("왼쪽 sería la izquierda.")],
    ["위층", h("No habla de otro piso.")],
  ], 0, { passage: "출구는 오른쪽에 있습니다." }),
  make.cloze("ko:sign-requests", "조용히 해 ___.", "주세요"),
  make.cloze("ko:sign-requests", "여기에 주차하지 ___.", "마세요", {
    diagnoses: [{ when: ["주세요"], why: h("¿El cartel pide aparcar o pide no hacerlo?") }],
  }),
  make.transform("ko:sign-requests", h("Conviértelo en una prohibición con -지 마세요."), "여기에서 먹어요.", ["여기에서 먹지 마세요", "여기서 먹지 마세요"]),
  make.transform("ko:sign-requests", h("Conviértelo en una petición cortés con -아/어 주세요."), "문을 닫아요.", "문을 닫아 주세요"),
  make.match("ko:sign-places", h("Une cada palabra con su significado."), [["출구", "salida"], ["입구", "entrada"], ["화장실", "baño"]]),
  make.spot("ko:sign-requests", ["여기에서", "담배를", "피우지", "마요."], 3, "마세요"),
  make.order("ko:scan-detail", ["휴대 전화를", "진동으로", "바꿔", "주세요"]),
  make.translate("ko:sign-requests", "No hagas fotos aquí, por favor.", ["여기에서 사진을 찍지 마세요", "여기서 사진을 찍지 마세요", "여기에서 사진 찍지 마세요"]),
]);
