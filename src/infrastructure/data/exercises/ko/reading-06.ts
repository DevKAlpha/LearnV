import { h, stageExercises } from "../build";

const dorm = "기숙사 점검 안내: 3층 학생은 수요일 오전 9시까지 방 문 앞에 점검표를 붙여 주세요.";
const grant = "장학금 신청 안내: 1학년 학생만 신청할 수 있습니다. 신청서는 금요일 오후 5시까지 학과 사무실에 내십시오.";

export default stageExercises({
  language: "ko", skill: "reading", stageId: "ko-reading-06", level: 2,
  concepts: {
    "ko:notice-target": {
      q: h("¿A quién se dirige el aviso? ¿Alguna palabra limita el grupo?"),
      x: h("El destinatario suele abrir el aviso (3층 학생은…). 만 limita el grupo: 1학년 학생만 = solo los de primero."),
    },
    "ko:notice-deadline": {
      q: h("¿Qué palabra marca el momento límite?"),
      x: h("까지 = hasta, como plazo (9시까지). 부터 = desde. 에서 indica el lugar o el origen, no el plazo."),
    },
    "ko:notice-action": {
      q: h("¿Qué verbo dice lo que hay que hacer? ¿Es un aviso formal?"),
      x: h("En avisos formales se usa -(으)십시오 o -아/어 주십시오 (내십시오, 이용해 주십시오); en notas menos formales, -(으)세요."),
    },
  },
}, (make) => [
  make.choice("ko:notice-target", h("¿Quién debe hacerlo?"), [
    ["3층 학생", h("El aviso empieza por 3층 학생은.")],
    ["모든 학생", h("Solo los del tercer piso.")],
    ["기숙사 직원", h("Lo hacen los estudiantes.")],
  ], 0, { passage: dorm }),
  make.choice("ko:notice-deadline", h("¿Hasta cuándo hay tiempo?"), [
    ["수요일 오전 9시", h("«수요일 오전 9시까지».")],
    ["수요일 오후 9시", h("Es 오전, por la mañana.")],
    ["목요일 오전", h("El plazo es el miércoles.")],
  ], 0, { passage: dorm }),
  make.choice("ko:notice-target", h("¿Quién puede solicitar la beca?"), [
    ["1학년 학생", h("만 limita: solo los de primero.")],
    ["모든 학생", h("1학년 학생만: no todos.")],
    ["4학년 학생", h("No se menciona cuarto.")],
  ], 0, { passage: grant }),
  make.choice("ko:notice-action", h("¿Dónde se entrega la solicitud?"), [
    ["학과 사무실", h("«학과 사무실에 내십시오».")],
    ["기숙사", h("No es en la residencia.")],
    ["도서관", h("No es en la biblioteca.")],
  ], 0, { passage: grant }),
  make.choice("ko:notice-action", h("¿Qué deben hacer los residentes?"), [
    ["계단을 이용해요", h("«계단을 이용해 주십시오».")],
    ["엘리베이터를 고쳐요", h("La revisión la hace otra persona.")],
    ["집에 있어요", h("No se pide quedarse en casa.")],
  ], 0, { passage: "엘리베이터 점검: 화요일 오후 1시부터 3시까지 엘리베이터를 사용할 수 없습니다. 계단을 이용해 주십시오." }),
  make.cloze("ko:notice-deadline", "금요일 오후 5시___ 내십시오.", "까지", {
    diagnoses: [{ when: ["부터"], why: h("¿Las 5 son el inicio o el límite?") }],
  }),
  make.cloze("ko:notice-target", "1학년 학생___ 신청할 수 있습니다.", "만"),
  make.cloze("ko:notice-action", "계단을 이용해 ___.", ["주십시오", "주세요"]),
  make.transform("ko:notice-action", h("Pásalo a la forma de aviso formal (-(으)십시오)."), "신청서를 내세요.", ["신청서를 내십시오", "신청서를 내 주십시오"]),
  make.match("ko:notice-target", h("Une cada palabra con su significado."), [["대상", "destinatarios"], ["마감", "plazo final"], ["점검", "revisión"]]),
  make.spot("ko:notice-deadline", ["3층", "학생은", "수요일", "9시에서", "점검표를", "붙여", "주세요."], 3, "9시까지"),
  make.order("ko:notice-deadline", ["수요일", "오전", "9시까지", "붙여", "주세요"]),
]);
