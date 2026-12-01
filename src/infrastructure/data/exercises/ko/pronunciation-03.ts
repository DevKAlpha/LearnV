import { h, stageExercises } from "../build";

export default stageExercises({
  language: "ko", skill: "pronunciation", stageId: "ko-pronunciation-03", level: 1,
  concepts: {
    "ko:batchim-sounds": {
      q: h("¿La consonante final se cierra sin soltar aire? ¿A cuál de los siete sonidos finales se parece?"),
      x: h("Al final de sílaba solo hay 7 sonidos: ㄱ, ㄴ, ㄷ, ㄹ, ㅁ, ㅂ, ㅇ. ㅅ, ㅈ, ㅊ, ㅌ, ㅎ suenan [ㄷ] (꽃 [꼳]); ㅋ y ㄲ suenan [ㄱ] (부엌 [부억]). 밤 y 방 se distinguen por ㅁ/ㅇ."),
    },
    "ko:liaison": {
      q: h("¿La palabra siguiente empieza por ㅇ? ¿Qué pasa entonces con la consonante final?"),
      x: h("Ante vocal, la consonante final pasa a la sílaba siguiente con su sonido real: 꽃이 [꼬치], 옷을 [오슬]. Sola, en cambio, se neutraliza: 꽃 [꼳], 옷 [옫]."),
    },
    "ko:particle-clarity": {
      q: h("¿Se oyen las partículas y las terminaciones, o se pierden al hablar deprisa?"),
      x: h("Al hablar deprisa, las partículas (를, 과) y las terminaciones (-습니다) se suelen comer. Marca cada sílaba final: el oyente las necesita para entender la estructura."),
    },
  },
}, (make) => [
  make.listen("ko:batchim-sounds", "꽃", h("¿Cómo suena 꽃 cuando va sola?"), [
    ["[꼳]", h("ㅊ final suena [ㄷ].")],
    ["[꼬치]", h("Así suena solo ante vocal: 꽃이.")],
    ["[꼬]", h("La consonante final se oye, aunque cerrada.")],
  ], 0),
  make.listen("ko:liaison", "꽃이 예뻐요.", h("¿Cómo suena 꽃이?"), [
    ["[꼬치]", h("Ante 이, la ㅊ pasa a la sílaba siguiente.")],
    ["[꼳이]", h("Ante vocal no se neutraliza.")],
    ["[꼬이]", h("La ㅊ no desaparece.")],
  ], 0),
  make.listen("ko:liaison", "옷을 입어요.", h("¿Cómo suena 옷을?"), [
    ["[오슬]", h("La ㅅ pasa a la partícula 을.")],
    ["[옫을]", h("Ante vocal, ㅅ conserva su sonido.")],
    ["[오을]", h("La ㅅ no se pierde.")],
  ], 0),
  make.listen("ko:batchim-sounds", "부엌", h("¿Cómo termina 부엌?"), [
    ["[부억]", h("ㅋ final suena [ㄱ].")],
    ["[부어크]", h("No se añade una vocal al final.")],
    ["[부엇]", h("ㅋ no suena como ㅅ.")],
  ], 0),
  make.choice("ko:batchim-sounds", h("¿Cuántos sonidos distintos puede tener una consonante final en coreano?"), [
    ["일곱 개 (7)", h("ㄱ, ㄴ, ㄷ, ㄹ, ㅁ, ㅂ, ㅇ.")],
    ["열네 개 (14)", h("Hay 14 consonantes básicas, pero solo 7 sonidos finales.")],
    ["스물일곱 개 (27)", h("Son las combinaciones escritas, no los sonidos.")],
  ], 0),
  make.pair("ko:batchim-sounds", ["밤", "방"], 1),
  make.pair("ko:batchim-sounds", ["산", "상"], 0),
  make.pair("ko:batchim-sounds", ["감", "강"], 1),
  make.dictation("ko:particle-clarity", "프로젝트를 통해 분석 능력을 길렀습니다.", "프로젝트를 통해 분석 능력을 길렀습니다"),
  make.dictation("ko:batchim-sounds", "부엌에 꽃이 있어요.", "부엌에 꽃이 있어요"),
  make.shadow("ko:particle-clarity", "프로젝트를 통해 분석 능력과 정확한 의사소통 능력을 길렀습니다."),
  make.shadow("ko:liaison", "옷을 입고 음악을 들어요."),
]);
