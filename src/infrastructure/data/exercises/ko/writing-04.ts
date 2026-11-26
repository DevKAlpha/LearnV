import { h, stageExercises } from "../build";

export default stageExercises({
  language: "ko", skill: "writing", stageId: "ko-writing-04", level: 1,
  task: { chunks: ["반면", "보다"] },
  concepts: {
    "ko:banmyeon": {
      q: h("¿Las dos opciones tienen rasgos opuestos? ¿El primer verbo es de estado o de acción?"),
      x: h("-(으)ㄴ 반면에 con adjetivos (편리한 반면에, 복잡한 반면에) y -는 반면에 con verbos de acción (늘어나는 반면에): contrasta dos rasgos opuestos."),
    },
    "ko:comparison": {
      q: h("¿Comparas dos cosas o eliges la mejor entre varias?"),
      x: h("A는 B보다 (더) + adjetivo = A es más … que B. 훨씬 refuerza la diferencia (mucho más). Entre tres o más: 가장 o 제일 (el más)."),
    },
    "ko:criteria": {
      q: h("¿Desde qué punto de vista comparas: coste, tiempo, calidad…?"),
      x: h("Nombre + 면에서 o 측면에서 = en cuanto a…: 비용 면에서, 시간 측면에서. Nombrar el criterio hace la comparación objetiva."),
    },
  },
}, (make) => [
  make.cloze("ko:banmyeon", "온라인 수업은 편리한 ___ 상호 작용이 적다.", ["반면에", "반면"]),
  make.transform("ko:banmyeon", h("Une las dos frases con -(으)ㄴ 반면에."), "서울은 복잡하다. 제주는 조용하다.", ["서울은 복잡한 반면에 제주는 조용하다", "서울은 복잡한 반면 제주는 조용하다"]),
  make.cloze("ko:comparison", "버스가 지하철___ 느려요.", "보다"),
  make.transform("ko:comparison", h("Compara las dos ciudades con 보다."), "서울은 커요. 부산은 작아요.", ["서울은 부산보다 커요", "서울은 부산보다 더 커요"]),
  make.cloze("ko:criteria", "비용 ___ 온라인 수업이 유리하다.", ["면에서", "측면에서"], { prompt: h("Completa con «en cuanto a…».") }),
  make.choice("ko:criteria", h("¿Qué frase compara con un criterio claro?"), [
    ["시간 면에서 온라인 수업이 더 효율적이다.", h("Nombra el criterio (el tiempo) y compara.")],
    ["둘 다 좋지만 다르다.", h("No hay criterio: solo dice que son distintos.")],
    ["나는 대면 수업이 그냥 좋다.", h("Es una preferencia sin razón.")],
  ], 0),
  make.spot("ko:comparison", ["이", "방법은", "저", "방법보다", "많이", "싸다."], 4, "훨씬"),
  make.order("ko:banmyeon", ["온라인 수업은", "편리한", "반면에", "집중하기", "어렵다"]),
  make.translate("ko:comparison", "Corea es más grande que Portugal.", ["한국은 포르투갈보다 커요", "한국은 포르투갈보다 더 커요", "한국은 포르투갈보다 크다", "한국은 포르투갈보다 더 크다"]),
  make.choice("ko:banmyeon", h("¿Qué frase usa bien 반면에?"), [
    ["서울은 복잡한 반면에 제주는 조용하다.", h("Adjetivo + ㄴ 반면에 y dos rasgos opuestos.")],
    ["서울은 복잡하는 반면에 제주는 조용하다.", h("Con un adjetivo se usa -(으)ㄴ, no -는.")],
    ["서울은 복잡한 반면에 서울은 크다.", h("No contrasta dos cosas distintas.")],
  ], 0),
  make.cloze("ko:comparison", "세 방법 중에서 이 방법이 ___ 좋다.", ["가장", "제일"], {
    diagnoses: [{ when: ["더"], why: h("¿Comparas dos cosas o eliges una entre tres?") }],
  }),
  make.transform("ko:criteria", h("Reescríbelo empezando por el criterio: 시간 면에서."), "온라인 수업은 시간을 아끼는 데 좋다.", ["시간 면에서 온라인 수업이 좋다", "시간 면에서 온라인 수업은 좋다", "시간 면에서 온라인 수업이 더 좋다"]),
]);
