import { h, stageExercises } from "../build";

export default stageExercises({
  language: "ko", skill: "pronunciation", stageId: "ko-pronunciation-02", level: 1,
  concepts: {
    "ko:thought-groups": {
      q: h("¿Dónde termina un grupo de palabras con sentido completo?"),
      x: h("Haz la pausa entre grupos de sentido, a menudo tras -고 o -(으)ㄴ 후 y antes del verbo final: «과정을 비교한 후 / 이 전공을 선택했습니다»."),
    },
    "ko:eu-u": {
      q: h("¿Los labios iban redondeados hacia delante o estirados, sin redondear?"),
      x: h("ㅜ redondea los labios como una «u» (굴, 둘, 운, 군); ㅡ los deja estirados, como una «u» sonriendo (글, 들, 은, 근)."),
    },
    "ko:particles": {
      q: h("¿La partícula va pegada a su nombre o separada por una pausa?"),
      x: h("Las partículas (에서, 을/를, 은/는) forman una unidad con el nombre: «학교에서», nunca «학교 / 에서». La pausa, si la hay, va después de la partícula."),
    },
  },
}, (make) => [
  make.pair("ko:eu-u", ["글", "굴"], 1),
  make.pair("ko:eu-u", ["들", "둘"], 0),
  make.pair("ko:eu-u", ["은", "운"], 1),
  make.pair("ko:eu-u", ["근", "군"], 0),
  make.listen("ko:thought-groups", "과정을 비교한 후 무역 분석과 지역 전문성을 연결하는 이 전공을 선택했습니다.", h("¿Qué división en grupos es la más natural?"), [
    ["과정을 비교한 후 / 무역 분석과 지역 전문성을 연결하는 / 이 전공을 선택했습니다", h("Cada pausa cierra una idea.")],
    ["과정을 / 비교한 후 무역 분석과 / 지역 전문성을 연결하는 이 / 전공을 선택했습니다", h("Corta el objeto de su verbo y «이» de su nombre.")],
    ["과정을 비교한 후 무역 / 분석과 지역 전문성을 / 연결하는 이 전공을 선택했습니다", h("Separa «무역» de «분석», que van juntos.")],
  ], 0),
  make.choice("ko:particles", h("¿Qué pausa es incorrecta?"), [
    ["학교 / 에서 공부해요", h("Separa el nombre de su partícula.")],
    ["학교에서 / 공부해요", h("La pausa va tras la partícula: correcto.")],
    ["학교에서 공부하고 / 집에 가요", h("La pausa va tras -고: correcto.")],
  ], 0),
  make.order("ko:thought-groups", ["과정을 비교한 후", "무역 분석과 지역 전문성을 연결하는", "이 전공을", "선택했습니다"], {
    prompt: h("Ordena los grupos de sentido de la frase."),
  }),
  make.dictation("ko:thought-groups", "이 전공을 선택했습니다.", "이 전공을 선택했습니다"),
  make.dictation("ko:eu-u", "두 사람이 그림을 그려요.", "두 사람이 그림을 그려요"),
  make.shadow("ko:thought-groups", "과정을 비교한 후, 이 전공을 선택했습니다."),
  make.shadow("ko:particles", "저는 한국에서 경영학을 공부하고 싶습니다."),
  make.listen("ko:particles", "도서관에서 책을 빌리고 집에 갔어요.", h("¿Dónde va la pausa más natural?"), [
    ["도서관에서 책을 빌리고 / 집에 갔어요", h("Tras -고, entre las dos acciones.")],
    ["도서관 / 에서 책을 빌리고 집에 갔어요", h("Separa el nombre de su partícula.")],
    ["도서관에서 책을 / 빌리고 집에 / 갔어요", h("Corta las acciones por la mitad.")],
  ], 0),
]);
