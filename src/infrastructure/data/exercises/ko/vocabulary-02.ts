import { h, stageExercises } from "../build";

export default stageExercises({
  language: "ko", skill: "vocabulary", stageId: "ko-vocabulary-02", level: 1,
  concepts: {
    "ko:siblings": {
      q: h("¿Quién habla, un chico o una chica? ¿El hermano o la hermana es mayor o menor?"),
      x: h("Hermanos mayores según quien habla: un chico dice 형 (hermano) y 누나 (hermana); una chica, 오빠 y 언니. Los menores son 동생 para todos."),
    },
    "ko:extended": {
      q: h("¿Es de la familia del padre o de la madre?"),
      x: h("Lado del padre: 큰아버지 o 작은아버지 (hermanos del padre), 고모 (hermana). Lado de la madre: 외삼촌 (hermano), 이모 (hermana)."),
    },
    "ko:family-core": {
      q: h("¿Qué miembro de la familia es y qué edad relativa tiene?"),
      x: h("Núcleo: 아버지, 어머니, 부모님 (padres), 할머니, 할아버지, 동생 (hermano/a menor). Para contar: 우리 가족은 네 명이에요."),
    },
  },
}, (make) => [
  make.choice("ko:siblings", h("¿Cómo llama un chico a su hermano mayor?"), [
    ["형", h("Chico + hermano mayor.")],
    ["오빠", h("Así lo llama una chica.")],
    ["언니", h("Es la hermana mayor de una chica.")],
  ], 0),
  make.choice("ko:siblings", h("¿Cómo llama una chica a su hermano mayor?"), [
    ["오빠", h("Chica + hermano mayor.")],
    ["형", h("Así lo llama un chico.")],
    ["누나", h("Es la hermana mayor de un chico.")],
  ], 0),
  make.choice("ko:siblings", h("¿Cómo llama un chico a su hermana mayor?"), [
    ["누나", h("Chico + hermana mayor.")],
    ["언니", h("Así la llama una chica.")],
    ["오빠", h("Es el hermano mayor de una chica.")],
  ], 0),
  make.choice("ko:siblings", h("¿Cómo llama una chica a su hermana mayor?"), [
    ["언니", h("Chica + hermana mayor.")],
    ["누나", h("Así la llama un chico.")],
    ["형", h("Es el hermano mayor de un chico.")],
  ], 0),
  make.choice("ko:extended", h("El hermano del padre es…"), [
    ["큰아버지 또는 작은아버지", h("Mayor o menor que el padre.")],
    ["이모", h("Es la hermana de la madre.")],
    ["외삼촌", h("Es el hermano de la madre.")],
  ], 0),
  make.choice("ko:extended", h("La hermana de la madre es…"), [
    ["이모", h("Lado de la madre, mujer.")],
    ["고모", h("Es la hermana del padre.")],
    ["큰어머니", h("Es la esposa del hermano mayor del padre.")],
  ], 0),
  make.match("ko:family-core", h("Une cada palabra con su significado."), [["할머니", "abuela"], ["동생", "hermano o hermana menor"], ["부모님", "padres"]]),
  make.cloze("ko:family-core", "제 ___은 고등학생이에요. (hermano o hermana menor)", "동생"),
  make.cloze("ko:extended", "아버지의 여동생은 ___예요.", "고모", {
    diagnoses: [{ when: ["이모"], why: h("¿Es del lado del padre o de la madre?") }],
  }),
  make.spot("ko:siblings", ["저는", "여자예요.", "제", "형은", "스물다섯", "살이에요."], 3, "오빠는"),
  make.order("ko:family-core", ["우리", "가족은", "네", "명이에요"]),
  make.translate("ko:family-core", "Tengo un hermano menor.", ["동생이 한 명 있어요", "저는 동생이 한 명 있어요", "동생이 있어요", "저는 동생이 있어요", "남동생이 한 명 있어요", "남동생이 있어요"]),
]);
