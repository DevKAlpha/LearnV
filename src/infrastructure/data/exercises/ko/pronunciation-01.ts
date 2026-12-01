import { h, stageExercises } from "../build";

export default stageExercises({
  language: "ko", skill: "pronunciation", stageId: "ko-pronunciation-01", level: 1,
  concepts: {
    "ko:eo-o": {
      q: h("¿Los labios estaban redondeados o abiertos y relajados?"),
      x: h("ㅗ se dice con los labios redondeados (고기, 오른, 종); ㅓ con la boca abierta y los labios relajados, entre «o» y «a» (거기, 어른, 정). El español solo tiene una «o»."),
    },
    "ko:liaison": {
      q: h("¿La sílaba siguiente empieza por ㅇ? ¿Adónde pasa entonces la consonante final?"),
      x: h("Enlace (연음): si una sílaba con 받침 va seguida de ㅇ, la consonante pasa a la siguiente: 음악 [으막], 한국어 [한구거], 직업이 [지거비]."),
    },
    "ko:pace": {
      q: h("¿Qué palabras llevan la información que el entrevistador debe recordar?"),
      x: h("Habla a un ritmo tranquilo y marca las palabras clave (nombre, país, carrera, experiencia). Las partículas y terminaciones se dicen sin prisa, pero no se omiten."),
    },
  },
}, (make) => [
  make.pair("ko:eo-o", ["거기", "고기"], 1),
  make.pair("ko:eo-o", ["어른", "오른"], 0),
  make.pair("ko:eo-o", ["정", "종"], 1),
  make.pair("ko:eo-o", ["서다", "소다"], 0),
  make.listen("ko:liaison", "음악", h("¿Cómo suena 음악?"), [
    ["[으막]", h("La ㅁ final pasa a la sílaba siguiente.")],
    ["[음 악]", h("No se hace pausa: la consonante se enlaza.")],
    ["[응악]", h("La ㅁ no cambia a ㅇ.")],
  ], 0),
  make.listen("ko:liaison", "한국어", h("¿Cómo suena 한국어?"), [
    ["[한구거]", h("La ㄱ de 국 pasa a 어.")],
    ["[한국 어]", h("Sin pausa: hay enlace.")],
    ["[항국어]", h("La ㄴ de 한 no cambia.")],
  ], 0),
  make.listen("ko:liaison", "직업이", h("¿Cómo suena 직업이?"), [
    ["[지거비]", h("Se enlazan las dos consonantes finales.")],
    ["[직업 이]", h("La partícula no se separa.")],
    ["[지겁이]", h("También la ㅂ pasa a 이.")],
  ], 0),
  make.dictation("ko:pace", "저는 국제경영을 공부하고 싶어요.", "저는 국제경영을 공부하고 싶어요"),
  make.dictation("ko:eo-o", "고기를 좋아해요.", "고기를 좋아해요"),
  make.shadow("ko:pace", "안녕하세요. 저는 스페인에서 온 마리아입니다."),
  make.shadow("ko:liaison", "제 전공은 국제경영이고, 한국어를 일 년 동안 배웠습니다."),
  make.choice("ko:pace", h("En una presentación, ¿qué palabras deben oírse con más claridad?"), [
    ["이름, 전공, 경험", h("Son la información clave.")],
    ["저는, 그리고", h("Son palabras de unión: no llevan la información.")],
    ["조사와 어미만", h("Se dicen claras, pero no son lo más importante.")],
  ], 0),
]);
