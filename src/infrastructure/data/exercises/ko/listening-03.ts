import { h, stageExercises } from "../build";

const script = "민지가 교수님을 만났어요. 교수님, 안녕하세요? 네, 민지 씨. 잘 지냈어요? 네, 잘 지냈습니다. 교수님은 어떻게 지내셨어요? 오후에 민지는 친구 지수를 만났어요. 지수야, 안녕! 어, 민지야! 밥 먹었어? 응, 먹었어. 너는?";

export default stageExercises({
  language: "ko", skill: "listening", stageId: "ko-listening-03", level: 1,
  input: { audio: script, source: h("Minji saluda a su profesor por la mañana y a una amiga por la tarde (diálogo original).") },
  task: {
    prompt: "들은 두 인사를 비교해 한두 문장으로 쓰세요. 민지는 누구에게 어떤 말을 썼나요?",
    checklist: ["두 상황을 모두 씀", "높임말과 반말을 구분함", "들은 문장을 그대로 베끼지 않음"],
  },
  concepts: {
    "ko:gist": {
      q: h("¿Qué cambia entre la primera conversación y la segunda?"),
      x: h("La idea principal es que el saludo cambia según la relación: con el profesor, 존댓말 y -시-; con la amiga, 반말 y 야."),
    },
    "ko:speech-levels": {
      q: h("¿La frase termina en -요 o -습니다, o sin ellos? ¿Quién habla con quién?"),
      x: h("존댓말 (con -요 o -습니다) para profesores, mayores o desconocidos; 반말 (sin -요) solo entre amigos cercanos o con alguien más joven."),
    },
    "ko:honorific-si": {
      q: h("¿El sujeto es alguien a quien se debe respeto? ¿Qué sílaba lo marca en el verbo?"),
      x: h("-시- muestra respeto hacia el sujeto: 지내다 → 지내셨어요 (en pasado, 시 + 었 = 셨). Nunca se usa para hablar de uno mismo."),
    },
    "ko:greeting": {
      q: h("¿Es una pregunta literal o una forma de decir «¿qué tal?»?"),
      x: h("Muchos saludos coreanos son preguntas: 잘 지냈어요? (¿has estado bien?), 밥 먹었어? (¿has comido?). No piden información: basta una respuesta breve."),
    },
    "ko:vocative": {
      q: h("¿Cómo se llama a una amiga por su nombre? ¿El nombre termina en consonante?"),
      x: h("Para llamar a un amigo: nombre + 야 si acaba en vocal (지수야, 민지야), + 아 si acaba en consonante (지훈아). Con desconocidos se usa 씨."),
    },
  },
}, (make) => [
  make.listen("ko:speech-levels", "교수님, 안녕하세요?", h("¿A quién saluda Minji con esta frase?"), [
    ["교수님", h("Usa 교수님 y -요: habla con su profesor.")],
    ["친구", h("A la amiga le dice 안녕, sin -요.")],
    ["동생", h("No aparece ningún hermano.")],
  ], 0),
  make.listen("ko:speech-levels", "지수야, 안녕!", h("¿Qué relación hay entre Minji y Jisu?"), [
    ["친구", h("반말 y 야: son amigas.")],
    ["교수님과 학생", h("Con el profesor usaría 존댓말.")],
    ["처음 만난 사람", h("A alguien desconocido no se le habla en 반말.")],
  ], 0),
  make.listen("ko:greeting", "밥 먹었어?", h("¿Qué significa aquí esta pregunta?"), [
    ["안부를 묻는 인사", h("Es un saludo: «¿qué tal?».")],
    ["밥을 같이 먹자는 초대", h("No invita a comer.")],
    ["식당에서 하는 주문", h("No están en un restaurante.")],
  ], 0),
  make.cloze("ko:honorific-si", "교수님은 어떻게 지내___어요?", "셨", { audio: "교수님은 어떻게 지내셨어요?" }),
  make.transform("ko:speech-levels", h("Pásalo a 반말, como entre amigas."), "밥 먹었어요?", "밥 먹었어"),
  make.transform("ko:speech-levels", h("Pásalo a 존댓말, con -요."), "응, 먹었어.", ["네, 먹었어요", "예, 먹었어요"]),
  make.dictation("ko:greeting", "잘 지냈어요?", "잘 지냈어요"),
  make.dictation("ko:honorific-si", "교수님은 어떻게 지내셨어요?", "교수님은 어떻게 지내셨어요"),
  make.choice("ko:vocative", h("¿Cómo llama Minji a su amiga Jisu (지수)?"), [
    ["지수야", h("Nombre acabado en vocal + 야.")],
    ["지수 씨", h("씨 es cortés y distante: no se usa entre amigas cercanas.")],
    ["지수님", h("님 es demasiado formal para una amiga.")],
  ], 0),
  make.cloze("ko:vocative", "어, 민지___!", "야", {
    audio: "어, 민지야!",
    diagnoses: [{ when: ["아"], why: h("¿«민지» termina en consonante final?") }],
  }),
  make.order("ko:greeting", ["교수님은", "어떻게", "지내셨어요"]),
  make.listen("ko:gist", undefined, h("¿Qué muestra el audio?"), [
    ["상대에 따라 인사가 달라져요", h("El saludo cambia según la persona.")],
    ["교수님과 친구가 싸워요", h("Nadie discute.")],
    ["민지가 밥을 안 먹어요", h("Minji dice que ya ha comido.")],
  ], 0),
]);
