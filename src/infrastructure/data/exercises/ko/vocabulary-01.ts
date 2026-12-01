import { h, stageExercises } from "../build";

export default stageExercises({
  language: "ko", skill: "vocabulary", stageId: "ko-vocabulary-01", level: 1,
  concepts: {
    "ko:greet-formal": {
      q: h("¿Es la primera vez que os veis, y con alguien mayor o de rango superior?"),
      x: h("Primer encuentro formal: 안녕하세요. 처음 뵙겠습니다. En situaciones formales se usa 합니다체: 만나서 반갑습니다."),
    },
    "ko:greet-situational": {
      q: h("¿En qué momento exacto se dice: antes o después de comer, al acabar el trabajo, al interrumpir?"),
      x: h("Expresiones fijas: 잘 먹겠습니다 (antes de comer), 잘 먹었습니다 (después), 수고하셨습니다 (al acabar el trabajo), 실례합니다 (al interrumpir)."),
    },
    "ko:farewell": {
      q: h("¿Quién se va y quién se queda?"),
      x: h("안녕히 가세요 = «vete bien», a quien se va. 안녕히 계세요 = «quédate bien», a quien se queda cuando eres tú quien se va."),
    },
  },
}, (make) => [
  make.choice("ko:greet-formal", h("Saludas a un profesor por primera vez."), [
    ["안녕하세요. 처음 뵙겠습니다.", h("Primer encuentro, forma respetuosa.")],
    ["안녕! 반가워.", h("Es 반말: entre amigos.")],
    ["잘 가요.", h("Es una despedida.")],
  ], 0),
  make.choice("ko:farewell", h("Te vas y la otra persona se queda."), [
    ["안녕히 계세요.", h("A quien se queda: 계세요.")],
    ["안녕히 가세요.", h("Eso se dice a quien se va.")],
    ["잘 먹겠습니다.", h("Se dice antes de comer.")],
  ], 0),
  make.choice("ko:farewell", h("La otra persona se va y tú te quedas."), [
    ["안녕히 가세요.", h("A quien se va: 가세요.")],
    ["안녕히 계세요.", h("Eso lo dice quien se va.")],
    ["처음 뵙겠습니다.", h("Es para el primer encuentro.")],
  ], 0),
  make.choice("ko:greet-situational", h("Justo antes de empezar a comer."), [
    ["잘 먹겠습니다.", h("Futuro: «voy a comer bien».")],
    ["잘 먹었습니다.", h("Pasado: se dice al terminar.")],
    ["수고하셨습니다.", h("Se dice al acabar el trabajo.")],
  ], 0),
  make.choice("ko:greet-situational", h("Al final de la jornada, a un compañero de trabajo."), [
    ["수고하셨습니다.", h("Agradece el esfuerzo del día.")],
    ["잘 먹겠습니다.", h("Es para la comida.")],
    ["처음 뵙겠습니다.", h("Es para conocerse.")],
  ], 0),
  make.match("ko:greet-situational", h("Une cada expresión con su uso."), [["실례합니다", "disculpe (al interrumpir)"], ["감사합니다", "gracias"], ["죄송합니다", "lo siento"]]),
  make.cloze("ko:greet-formal", "안녕하세요. 처음 ___.", "뵙겠습니다"),
  make.cloze("ko:farewell", "안녕히 ___. (a alguien que se va)", "가세요", {
    diagnoses: [{ when: ["계세요"], why: h("¿La otra persona se va o se queda?") }],
  }),
  make.cloze("ko:greet-situational", "잘 ___. (después de comer)", "먹었습니다", {
    diagnoses: [{ when: ["먹겠습니다"], why: h("¿Ya has comido o vas a comer?") }],
  }),
  make.transform("ko:greet-formal", h("Pásalo a 합니다체."), "만나서 반가워요.", "만나서 반갑습니다"),
  make.order("ko:greet-formal", ["안녕하세요.", "처음", "뵙겠습니다"]),
  make.translate("ko:greet-formal", "Encantado de conocerle.", ["만나서 반갑습니다", "만나서 반가워요", "반갑습니다"]),
]);
