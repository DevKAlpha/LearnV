import { h, stageExercises } from "../build";

const restaurant = "가: 주문하시겠어요? 나: 네, 비빔밥 하나하고 물 주세요. 가: 맵게 드릴까요?";
const library = "가: 이 책을 빌리고 싶어요. 나: 학생증 있으세요? 이 주 후에 반납하세요.";

export default stageExercises({
  language: "ko", skill: "reading", stageId: "ko-reading-05", level: 1,
  concepts: {
    "ko:relationship-clues": {
      q: h("¿Qué palabras muestran quién atiende y quién pide un servicio?"),
      x: h("La relación se deduce de las expresiones: 주문하시겠어요? (camarero), 어디가 아프세요? (médico), 학생증 있으세요? (bibliotecario), 네, 선생님 (alumno)."),
    },
    "ko:context-detail": {
      q: h("¿Qué objeto o servicio se menciona y dónde se suele pedir?"),
      x: h("El lugar se deduce de lo que se pide: comida → 식당, medicinas → 병원 o 약국, libros → 도서관. Los plazos van con 후에: 이 주 후에."),
    },
    "ko:role-language": {
      q: h("¿Habla quien atiende (más formal) o quien pide?"),
      x: h("Quien atiende usa formas humildes y honoríficas: 드릴까요?, 주문하시겠어요?. Quien pide usa 주세요: 비빔밥 하나 주세요. 하고 = y (entre nombres)."),
    },
  },
}, (make) => [
  make.choice("ko:relationship-clues", h("¿Qué relación hay entre las dos personas?"), [
    ["식당 직원과 손님", h("주문하시겠어요? es lo que pregunta quien atiende.")],
    ["선생님과 학생", h("No hay nada de clase.")],
    ["친구와 친구", h("Entre amigos no se usaría 주문하시겠어요?.")],
  ], 0, { passage: restaurant }),
  make.choice("ko:context-detail", h("¿Dónde están?"), [
    ["식당", h("Piden comida: 비빔밥.")],
    ["병원", h("Nadie habla de salud.")],
    ["학교", h("No hay clase.")],
  ], 0, { passage: restaurant }),
  make.choice("ko:relationship-clues", h("¿Qué relación hay entre las dos personas?"), [
    ["의사와 환자", h("어디가 아프세요? y el medicamento: consulta médica.")],
    ["선생님과 학생", h("No hay clase ni deberes.")],
    ["친구와 친구", h("Se usan formas de servicio, no de amistad.")],
  ], 0, { passage: "가: 어디가 아프세요? 나: 어제부터 목이 아파요. 가: 이 약을 하루에 세 번 드세요." }),
  make.choice("ko:relationship-clues", h("¿Qué relación hay entre las dos personas?"), [
    ["도서관 직원과 학생", h("Préstamo y carné de estudiante.")],
    ["식당 직원과 손님", h("No se pide comida.")],
    ["의사와 환자", h("Nadie está enfermo.")],
  ], 0, { passage: library }),
  make.choice("ko:context-detail", h("¿Cuándo hay que devolver el libro?"), [
    ["이 주 후에", h("«이 주 후에 반납하세요»: en dos semanas.")],
    ["내일", h("No es mañana.")],
    ["한 달 후에", h("Son dos semanas, no un mes.")],
  ], 0, { passage: library }),
  make.choice("ko:relationship-clues", h("¿Qué relación hay entre las dos personas?"), [
    ["선생님과 학생", h("«네, 선생님» y los deberes.")],
    ["직원과 손님", h("No hay servicio ni pedido.")],
    ["의사와 환자", h("No hay síntomas.")],
  ], 0, { passage: "가: 지난주 숙제 다 했어요? 나: 네, 선생님. 여기 있습니다." }),
  make.cloze("ko:role-language", "비빔밥 하나___ 물 주세요.", "하고"),
  make.cloze("ko:role-language", "맵게 ___까요?", "드릴", {
    diagnoses: [{ when: ["줄"], why: h("¿Quien atiende habla con forma humilde o neutra?") }],
  }),
  make.match("ko:role-language", h("Une cada frase con quien la dice."), [["주문하시겠어요?", "직원"], ["물 주세요", "손님"], ["반납하세요", "도서관 직원"]]),
  make.transform("ko:role-language", h("Pídelo de forma cortés con 주세요."), "비빔밥 하나.", "비빔밥 하나 주세요"),
  make.order("ko:role-language", ["비빔밥", "하나하고", "물", "주세요"]),
  make.translate("ko:role-language", "¿Qué le duele? (lo pregunta el médico)", ["어디가 아프세요", "어디가 아파요"]),
]);
