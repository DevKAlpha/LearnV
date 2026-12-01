import { h, stageExercises } from "../build";

export default stageExercises({
  language: "ko", skill: "reading", stageId: "ko-reading-04", level: 1,
  concepts: {
    "ko:table-condition": {
      q: h("¿Qué condición de la persona descarta alguna opción del horario?"),
      x: h("Compara cada fila del horario con todas las condiciones (días libres, horas de trabajo). Si una condición falla, la opción se descarta."),
    },
    "ko:days": {
      q: h("¿Con qué día empieza la palabra? ¿Es un día laborable o de fin de semana?"),
      x: h("Días: 월 (lunes), 화, 수, 목, 금, 토, 일 (domingo) + 요일. 평일 = de lunes a viernes; 주말 = sábado y domingo."),
    },
    "ko:clock-time": {
      q: h("¿Es la hora del reloj o una duración? ¿Es por la mañana o por la tarde?"),
      x: h("Hora: número nativo + 시 (여섯 시); duración: 시간 (두 시간). 오전 = antes de las 12; 오후 = después. 18시 = 오후 여섯 시."),
    },
  },
}, (make) => [
  make.choice("ko:table-condition", h("¿Qué clases puede tomar Minho?"), [
    ["회화반과 TOPIK반", h("A las 18 h entre semana y el sábado: después de trabajar.")],
    ["쓰기반", h("A las 16 h todavía trabaja.")],
    ["모든 수업", h("La clase de escritura choca con su trabajo.")],
  ], 0, { passage: "회화반: 월·수 18시 / 쓰기반: 화·목 16시 / TOPIK반: 토 10시. 민호는 평일 오후 5시까지 일합니다." }),
  make.choice("ko:table-condition", h("¿Puede ir Jia a la piscina?"), [
    ["갈 수 없어요", h("El sábado cierra a las 13 h y ella solo tiene la tarde.")],
    ["토요일 오후에 갈 수 있어요", h("A esa hora el sábado ya está cerrada.")],
    ["일요일에 가요", h("El domingo cierra: 휴무.")],
  ], 0, { passage: "수영장: 월~금 06:00–21:00, 토 09:00–13:00, 일 휴무. 지아는 토요일 오후에만 시간이 있습니다." }),
  make.choice("ko:table-condition", h("¿Se puede ir el domingo a las 6 de la tarde?"), [
    ["아니요, 다섯 시에 닫아요", h("Fin de semana: de 10 a 17 h.")],
    ["네, 밤 열 시까지 열어요", h("Ese horario es solo entre semana.")],
    ["네, 일요일은 무료예요", h("No habla de precio.")],
  ], 0, { passage: "도서관 2층: 평일 9시–22시 / 주말 10시–17시." }),
  make.match("ko:days", h("Une cada sílaba con su día."), [["월", "lunes"], ["수", "miércoles"], ["토", "sábado"]]),
  make.cloze("ko:days", "평일은 월요일부터 금요일___예요.", "까지", {
    diagnoses: [{ when: ["부터"], why: h("¿El viernes es el inicio o el final del periodo?") }],
  }),
  make.cloze("ko:clock-time", "수업은 오후 여섯 ___에 시작해요.", "시", {
    diagnoses: [{ when: ["시간"], why: h("¿Es una hora del reloj o una duración?") }],
  }),
  make.cloze("ko:days", "주말은 토요일과 ___이에요.", "일요일"),
  make.transform("ko:clock-time", h("Di la hora con 오후 y número nativo."), "수업은 18시에 시작해요.", ["수업은 오후 여섯 시에 시작해요", "수업은 오후 6시에 시작해요"]),
  make.spot("ko:clock-time", ["수업은", "오후", "여섯", "시간에", "시작해요."], 3, "시에"),
  make.order("ko:clock-time", ["토요일", "오전", "열", "시에", "시작해요"]),
  make.translate("ko:clock-time", "La biblioteca abre hasta las diez de la noche.", ["도서관은 밤 열 시까지 열어요", "도서관은 밤 10시까지 열어요", "도서관은 밤 열 시까지 해요", "도서관은 밤 10시까지 해요", "도서관은 오후 열 시까지 열어요"]),
  make.choice("ko:clock-time", h("¿Qué hora es 오후 3시?"), [
    ["15시", h("오후 = después de mediodía: 12 + 3.")],
    ["3시", h("Eso sería 오전 3시, de madrugada.")],
    ["13시", h("13시 es 오후 1시.")],
  ], 0),
]);
