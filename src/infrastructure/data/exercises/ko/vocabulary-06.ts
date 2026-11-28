import { h, stageExercises } from "../build";

export default stageExercises({
  language: "ko", skill: "vocabulary", stageId: "ko-vocabulary-06", level: 2,
  concepts: {
    "ko:transport-verbs": {
      q: h("¿Subes, bajas o cambias de línea?"),
      x: h("타다 = subir o ir en; 내리다 = bajar; 갈아타다 = hacer transbordo. Con -고: 버스를 타고 가요."),
    },
    "ko:transport-particles": {
      q: h("¿Qué partícula pide ese verbo de transporte?"),
      x: h("Partículas: 지하철을 타다, 역에서 내리다, 2호선으로 갈아타다. El lugar donde bajas lleva 에서."),
    },
    "ko:transport-vocab": {
      q: h("¿Qué lugar o parte del transporte se nombra?"),
      x: h("Vocabulario: 역 (estación), 정류장 (parada), 호선 (línea de metro), 출구 (salida), 지하철 (metro)."),
    },
  },
}, (make) => [
  make.cloze("ko:transport-verbs", "시청역에서 2호선으로 ___.", ["갈아타세요", "갈아타요"], {
    diagnoses: [{ when: ["타세요", "내리세요"], why: h("¿Subes, bajas o cambias de línea?") }],
  }),
  make.cloze("ko:transport-verbs", "다음 역에서 ___. (bajarse)", ["내리세요", "내려요"]),
  make.cloze("ko:transport-verbs", "학교에 버스를 ___ 가요.", "타고"),
  make.cloze("ko:transport-particles", "저는 매일 지하철___ 타요.", "을", {
    diagnoses: [{ when: ["를"], why: h("¿«철» tiene consonante final?") }],
  }),
  make.choice("ko:transport-particles", h("¿Qué frase es correcta?"), [
    ["버스를 타요.", h("타다 lleva 을/를.")],
    ["버스를 내려요.", h("내리다 lleva 에서: 버스에서 내려요.")],
    ["버스를 갈아요.", h("갈다 no significa subir.")],
  ], 0),
  make.choice("ko:transport-particles", h("«Bájese en la estación de Myeongdong.»"), [
    ["명동역에서 내리세요.", h("El lugar donde bajas: 에서.")],
    ["명동역으로 내리세요.", h("(으)로 indica dirección o línea.")],
    ["명동역이 내리세요.", h("La estación no es quien baja.")],
  ], 0),
  make.match("ko:transport-verbs", h("Une cada verbo con su significado."), [["타다", "subir (a un transporte)"], ["내리다", "bajar"], ["갈아타다", "hacer transbordo"]]),
  make.transform("ko:transport-particles", h("Indica el transbordo a la línea 3 en la estación 교대 (교대역 · 3호선)."), "교대역 / 3호선", ["교대역에서 3호선으로 갈아타세요", "교대역에서 3호선으로 갈아타요"]),
  make.spot("ko:transport-particles", ["다음", "역에", "내리세요."], 1, "역에서"),
  make.order("ko:transport-vocab", ["2번", "출구로", "나가세요"]),
  make.translate("ko:transport-vocab", "Voy a la universidad en metro.", ["지하철을 타고 학교에 가요", "지하철로 학교에 가요", "지하철을 타고 대학교에 가요", "지하철로 대학교에 가요"]),
  make.cloze("ko:transport-vocab", "버스 ___에서 기다려요. (parada)", "정류장"),
]);
