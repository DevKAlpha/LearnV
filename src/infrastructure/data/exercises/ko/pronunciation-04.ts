import { h, stageExercises } from "../build";

export default stageExercises({
  language: "ko", skill: "pronunciation", stageId: "ko-pronunciation-04", level: 1,
  concepts: {
    "ko:question-rise": {
      q: h("Al final de la frase, ¿la voz subió o bajó?"),
      x: h("En coreano -요 sirve para preguntar y para afirmar: solo la entonación los distingue. Si sube al final (학생이에요↗), es pregunta; si baja (학생이에요↘), afirmación."),
    },
    "ko:statement-fall": {
      q: h("¿La respuesta suena terminada y segura, o deja la frase en el aire?"),
      x: h("Una afirmación termina con tono descendente en la última sílaba (-습니다↘): transmite seguridad. Si la voz sube o se corta, suena a duda."),
    },
    "ko:reason-focus": {
      q: h("¿Qué palabra contiene la razón y debe oírse más clara?"),
      x: h("Al dar razones, marca la palabra clave (지역 전문성) y la estructura -기 때문에 o 이유는 … 때문입니다. En una pregunta con 왜, el foco está en 왜."),
    },
  },
}, (make) => [
  make.listen("ko:question-rise", "학생이에요?", h("¿Es una pregunta o una afirmación?"), [
    ["질문", h("La voz sube al final: es una pregunta.")],
    ["대답", h("Una afirmación bajaría al final.")],
    ["명령", h("No es una orden.")],
  ], 0),
  make.listen("ko:question-rise", "학생이에요.", h("¿Es una pregunta o una afirmación?"), [
    ["대답", h("La voz baja al final: es una afirmación.")],
    ["질문", h("Una pregunta subiría al final.")],
    ["감탄", h("No expresa sorpresa.")],
  ], 0),
  make.listen("ko:reason-focus", "한국에 왜 가요?", h("¿Qué palabra lleva el foco de la pregunta?"), [
    ["왜", h("Es lo que se pregunta: el motivo.")],
    ["한국에", h("El destino ya se sabe.")],
    ["가요", h("El verbo no es lo que se pregunta.")],
  ], 0),
  make.choice("ko:statement-fall", h("¿Por qué conviene que el tono baje al final de tu respuesta?"), [
    ["답이 끝났고 확신이 있다는 것을 보여 줘요", h("Cierra la idea con seguridad.")],
    ["질문처럼 들려요", h("Eso pasa si la voz sube.")],
    ["더 공손해져요", h("La cortesía la dan -요 y -습니다, no el tono.")],
  ], 0),
  make.cloze("ko:reason-focus", "한국은 제 연구에 필요한 맥락을 제공하___ 선택했습니다.", "기 때문에", { audio: "한국은 제 연구에 필요한 맥락을 제공하기 때문에 선택했습니다." }),
  make.dictation("ko:statement-fall", "그래서 한국을 선택했습니다.", "그래서 한국을 선택했습니다"),
  make.dictation("ko:question-rise", "한국에 왜 가요?", "한국에 왜 가요"),
  make.shadow("ko:statement-fall", "한국은 제 학업 질문에 필요한 지역적 맥락을 제공하기 때문에 의도적으로 선택했습니다."),
  make.shadow("ko:question-rise", "다시 한번 말씀해 주시겠어요?"),
  make.order("ko:reason-focus", ["한국을", "선택한", "이유는", "두", "가지입니다"]),
  make.listen("ko:reason-focus", "제가 한국을 선택한 이유는 지역 전문성 때문입니다.", h("¿Cuál es la razón que da?"), [
    ["지역 전문성", h("Va justo antes de 때문입니다.")],
    ["날씨", h("No se habla del tiempo.")],
    ["친구", h("No menciona a ningún amigo.")],
  ], 0),
  make.choice("ko:question-rise", h("«먹었어요» se escribe igual como pregunta y como respuesta. ¿Qué indica que es una pregunta?"), [
    ["끝의 올라가는 억양", h("La entonación que sube al final.")],
    ["다른 어미", h("La terminación es la misma.")],
    ["다른 단어 순서", h("El orden no cambia.")],
  ], 0),
]);
