import { h, stageExercises } from "../build";

export default stageExercises({
  language: "ko", skill: "vocabulary", stageId: "ko-vocabulary-03", level: 1,
  concepts: {
    "ko:daily-collocations": {
      q: h("¿Qué verbo va con esa parte del cuerpo o con esa prenda?"),
      x: h("El coreano elige el verbo según la prenda: 옷을 입다, 신발을 신다, 모자를 쓰다. Aseo: 이를 닦다, 세수를 하다, 샤워를 하다."),
    },
    "ko:sequence": {
      q: h("¿Las acciones van una detrás de otra?"),
      x: h("-고 encadena acciones en orden: 먹고 가요. -아서/어서 une acciones muy ligadas: 일어나서 세수를 해요."),
    },
    "ko:time-of-day": {
      q: h("¿Qué parte del día es?"),
      x: h("아침 = mañana (y desayuno), 점심 = mediodía (y comida), 저녁 = tarde-noche (y cena), 밤 = noche."),
    },
  },
}, (make) => [
  make.cloze("ko:daily-collocations", "아침에 일어나서 이를 ___ 세수를 해요.", "닦고", {
    diagnoses: [{ when: ["씻고"], why: h("¿Qué verbo va con los dientes en coreano?") }],
  }),
  make.cloze("ko:daily-collocations", "아침에 ___를 해요. (lavarse la cara)", "세수"),
  make.cloze("ko:daily-collocations", "옷을 ___. (ponerse ropa)", "입어요"),
  make.cloze("ko:daily-collocations", "저녁에 샤워를 ___.", "해요"),
  make.choice("ko:daily-collocations", h("«Me lavo los dientes.» ¿Qué frase es correcta?"), [
    ["이를 닦아요.", h("Dientes + 닦다.")],
    ["이를 씻어요.", h("씻다 es lavar las manos o el cuerpo, no los dientes.")],
    ["이를 해요.", h("하다 no va con «dientes».")],
  ], 0),
  make.choice("ko:daily-collocations", h("«Me pongo un gorro.» ¿Qué frase es correcta?"), [
    ["모자를 써요.", h("Gorros y gafas: 쓰다.")],
    ["모자를 입어요.", h("입다 es para la ropa.")],
    ["모자를 신어요.", h("신다 es para el calzado.")],
  ], 0),
  make.match("ko:daily-collocations", h("Une cada prenda con su verbo."), [["옷", "입다"], ["신발", "신다"], ["모자", "쓰다"]]),
  make.transform("ko:sequence", h("Une las dos frases con -고."), "아침을 먹어요. 학교에 가요.", "아침을 먹고 학교에 가요"),
  make.spot("ko:daily-collocations", ["저는", "신발을", "입어요."], 2, "신어요"),
  make.order("ko:sequence", ["일어나서", "세수를", "하고", "아침을", "먹어요"]),
  make.translate("ko:sequence", "Por la noche me ducho y leo.", ["밤에 샤워를 하고 책을 읽어요", "저녁에 샤워를 하고 책을 읽어요", "밤에 샤워하고 책을 읽어요", "저녁에 샤워하고 책을 읽어요"]),
  make.cloze("ko:time-of-day", "___ 일곱 시에 일어나요. (por la mañana)", "아침", {
    diagnoses: [{ when: ["저녁", "밤"], why: h("¿A qué parte del día corresponde despertarse a las siete?") }],
  }),
]);
