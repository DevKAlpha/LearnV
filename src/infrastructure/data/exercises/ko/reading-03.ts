import { h, stageExercises } from "../build";

const books = "한국어 책 나눔: 토요일 오전 10시부터 학생회관 앞에서 무료로 책을 드립니다. 가방을 가져오세요.";
const bikes = "자전거 수리: 매주 수요일 오후 2시부터 5시까지 기숙사 앞에서 무료로 고쳐 드립니다.";

export default stageExercises({
  language: "ko", skill: "reading", stageId: "ko-reading-03", level: 1,
  concepts: {
    "ko:ad-purpose": {
      q: h("¿Qué ofrece el anuncio y a quién?"),
      x: h("El propósito de un anuncio es lo que ofrece: un servicio, un descuento, un evento. Palabras como 무료, 할인 o 나눔 lo señalan."),
    },
    "ko:benefit-condition": {
      q: h("¿Qué hay que hacer para conseguir el beneficio?"),
      x: h("La condición va con -(으)면: 보여 주시면, 사면. El beneficio suele ir al final: 할인해 드립니다. 받다 → 받아요 (última vocal ㅏ → -아요)."),
    },
    "ko:ad-detail": {
      q: h("¿Qué palabras marcan el inicio, el final o el lugar del evento?"),
      x: h("부터 = desde, 까지 = hasta (2시부터 5시까지), 앞에서 = delante de. Busca los números y los días de la semana."),
    },
  },
}, (make) => [
  make.choice("ko:ad-purpose", h("¿Qué anuncia el texto?"), [
    ["무료 책 나눔 행사", h("나눔 y 무료: se regalan libros.")],
    ["책 판매 행사", h("Los libros son gratis, no se venden.")],
    ["도서관 공사 안내", h("No habla de obras.")],
  ], 0, { passage: books }),
  make.choice("ko:ad-detail", h("¿Qué hay que llevar?"), [
    ["가방", h("«가방을 가져오세요».")],
    ["학생증", h("No lo pide.")],
    ["돈", h("Es gratis.")],
  ], 0, { passage: books }),
  make.choice("ko:benefit-condition", h("¿Cómo se consigue el descuento?"), [
    ["학생증을 보여 주면", h("La condición va con -면: 보여 주시면.")],
    ["커피를 두 잔 사면", h("No pide comprar dos.")],
    ["오전에 가면", h("No hay condición de horario.")],
  ], 0, { passage: "학생 할인: 학생증을 보여 주시면 커피를 20% 할인해 드립니다." }),
  make.choice("ko:ad-detail", h("¿Cuándo arreglan las bicicletas?"), [
    ["수요일 오후", h("«매주 수요일 오후 2시부터 5시까지».")],
    ["매일 오전", h("Solo los miércoles por la tarde.")],
    ["토요일", h("No se menciona el sábado.")],
  ], 0, { passage: bikes }),
  make.choice("ko:ad-purpose", h("¿Qué ofrece el anuncio?"), [
    ["자전거를 무료로 고쳐 주는 서비스", h("수리 y 무료로 고쳐 드립니다.")],
    ["자전거 판매", h("No venden bicicletas.")],
    ["자전거 대회", h("No es una competición.")],
  ], 0, { passage: bikes }),
  make.cloze("ko:benefit-condition", "학생증을 보여 주시___ 할인해 드립니다.", "면"),
  make.cloze("ko:benefit-condition", "책을 무료___ 드립니다.", "로"),
  make.cloze("ko:ad-detail", "오후 2시___ 5시까지 고쳐 드립니다.", "부터", {
    diagnoses: [{ when: ["까지"], why: h("¿La primera hora marca el inicio o el final?") }],
  }),
  make.match("ko:ad-purpose", h("Une cada palabra con su significado."), [["무료", "gratis"], ["할인", "descuento"], ["나눔", "reparto gratuito"]]),
  make.transform("ko:benefit-condition", h("Une las dos frases con -(으)면."), "학생증을 보여 줘요. 할인을 받아요.", "학생증을 보여 주면 할인을 받아요"),
  make.spot("ko:benefit-condition", ["학생증을", "보여", "주면", "할인을", "받어요."], 4, "받아요"),
  make.order("ko:ad-detail", ["토요일", "오전", "10시부터", "시작해요"]),
]);
