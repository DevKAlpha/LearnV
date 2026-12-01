import { h, stageExercises } from "../build";

export default stageExercises({
  language: "ko", skill: "pronunciation", stageId: "ko-pronunciation-06", level: 2,
  concepts: {
    "ko:native-numbers": {
      q: h("¿Cuentas personas, cosas u horas, o es una fecha, unos minutos o dinero?"),
      x: h("Números nativos (하나, 둘, 셋…) con 명, 개, 시 y 살: 다섯 명, 세 시, 열두 명. Delante del contador se acortan: 하나 → 한, 둘 → 두, 셋 → 세, 넷 → 네."),
    },
    "ko:sino-numbers": {
      q: h("¿Es un año, un mes, unos minutos, dinero o un porcentaje?"),
      x: h("Números sinocoreanos (일, 이, 삼…) para años, meses, minutos, dinero y porcentajes: 이천이십오 년, 삼십 분, 십칠 퍼센트. Ojo: 6월 = 유월, 10월 = 시월."),
    },
    "ko:counters": {
      q: h("¿Qué se cuenta: personas, objetos, horas o minutos?"),
      x: h("Cada cosa tiene su contador: 명 (personas), 개 (objetos), 시 (hora), 분 (minutos), 살 (edad). Con 개 y 명 se usan números nativos: 두 개, 세 명."),
    },
  },
}, (make) => [
  make.choice("ko:native-numbers", h("¿Cómo se lee 5명 (cinco personas)?"), [
    ["다섯 명", h("Personas: número nativo.")],
    ["오 명", h("오 es sinocoreano: no va con 명.")],
    ["다섯 사람명", h("명 ya es el contador de personas.")],
  ], 0),
  make.choice("ko:sino-numbers", h("¿Cómo se lee 2025년?"), [
    ["이천이십오 년", h("Los años usan números sinocoreanos.")],
    ["둘천스물다섯 년", h("Los nativos no se usan para años.")],
    ["이천스물다섯 년", h("No se mezclan los dos sistemas.")],
  ], 0),
  make.choice("ko:native-numbers", h("¿Cómo se lee 3시 (las tres)?"), [
    ["세 시", h("La hora usa números nativos, acortados.")],
    ["삼 시", h("Sinocoreano: aquí no.")],
    ["셋 시", h("Delante del contador, 셋 se acorta a 세.")],
  ], 0),
  make.choice("ko:sino-numbers", h("¿Cómo se lee 30분 (treinta minutos)?"), [
    ["삼십 분", h("Los minutos usan números sinocoreanos.")],
    ["서른 분", h("서른 es nativo: no va con minutos.")],
    ["세 분", h("세 분 significa «tres personas» (honorífico).")],
  ], 0),
  make.listen("ko:sino-numbers", "십칠 퍼센트포인트", h("¿Qué número has oído?"), [
    ["17", h("십칠 = diez y siete.")],
    ["70", h("Sería 칠십.")],
    ["7", h("Sería 칠.")],
  ], 0),
  make.listen("ko:native-numbers", "학생이 열두 명 있어요.", h("¿Cuántos estudiantes hay?"), [
    ["12", h("열두 = doce, número nativo.")],
    ["2", h("Sería 두 명.")],
    ["20", h("Sería 스무 명.")],
  ], 0),
  make.dictation("ko:sino-numbers", "2025년에 참여율을 17퍼센트포인트 높였습니다.", ["2025년에 참여율을 17퍼센트포인트 높였습니다", "이천이십오 년에 참여율을 십칠 퍼센트포인트 높였습니다"]),
  make.dictation("ko:native-numbers", "친구 세 명과 함께 갔어요.", ["친구 세 명과 함께 갔어요", "친구 3명과 함께 갔어요"]),
  make.cloze("ko:counters", "사과 ___ 개 주세요. (2)", "두", {
    diagnoses: [{ when: ["둘"], why: h("¿Qué pasa con 둘 delante de un contador?") }, { when: ["이"], why: h("¿Con 개 se usan números nativos o sinocoreanos?") }],
  }),
  make.cloze("ko:sino-numbers", "제 생일은 ___월 십일이에요. (6)", "유", {
    diagnoses: [{ when: ["육"], why: h("¿El mes de junio se lee de forma regular?") }],
  }),
  make.shadow("ko:native-numbers", "2025년에 다섯 명의 팀원과 함께 참여율을 17퍼센트포인트 높였습니다."),
  make.match("ko:counters", h("Une cada contador con lo que cuenta."), [["명", "personas"], ["개", "cosas"], ["시", "horas (en punto)"], ["분", "minutos"]]),
  make.order("ko:native-numbers", ["다섯", "명의", "팀원과", "함께"]),
]);
