import { h, stageExercises } from "../build";

const script = "안녕하세요. 저는 마리아예요. 스페인 사람이에요. 대학교에서 경영학을 공부해요. 만나서 반갑습니다. 안녕하세요, 마리아 씨. 저는 김지훈이에요. 한국 사람이에요. 저는 회사원이에요. 마리아 씨는 한국어를 어디에서 배워요? 세종학당에서 배워요. 일주일에 두 번 가요.";

export default stageExercises({
  language: "ko", skill: "listening", stageId: "ko-listening-02", level: 1,
  input: { audio: script, source: h("Dos personas se conocen y se presentan (diálogo original).") },
  task: {
    prompt: "두 사람의 대화를 한두 문장으로 요약하세요. 두 사람은 어느 나라 사람이고, 무엇을 하나요?",
    checklist: ["두 사람을 모두 소개함", "직업이나 공부를 하나씩 씀", "들은 문장을 그대로 베끼지 않음"],
  },
  concepts: {
    "ko:gist": {
      q: h("¿Quiénes hablan y qué hacen sobre todo en la conversación?"),
      x: h("Es una primera conversación: los dos se presentan con nombre, país y ocupación. La idea principal es la situación completa, no un dato suelto."),
    },
    "ko:detail": {
      q: h("¿Qué palabra exacta oíste justo después del tema de la pregunta?"),
      x: h("Un detalle se responde con lo que se dijo: escucha el número o el nombre que sigue al tema (스페인 사람, 회사원, 두 번) y no te guíes por lo que parece lógico."),
    },
    "ko:ieyo-yeyo": {
      q: h("¿La última sílaba de la palabra tiene consonante final (받침)?"),
      x: h("Tras consonante final se usa 이에요 (학생이에요, 지훈이에요); tras vocal, 예요 (마리아예요, 의사예요)."),
    },
    "ko:self-intro": {
      q: h("¿Qué expresión fija se usa al conocer a alguien?"),
      x: h("Fórmulas de presentación: 저는 ___이에요/예요 (soy…), ___ 사람이에요 (soy de…), 만나서 반갑습니다 (encantado de conocerte)."),
    },
    "ko:question-where": {
      q: h("¿Qué palabra interrogativa oíste y qué partícula la acompaña?"),
      x: h("어디에서 + verbo pregunta dónde se hace algo (어디에서 배워요?). 어디에 va con estar o ir: 어디에 있어요?, 어디에 가요?"),
    },
  },
}, (make) => [
  make.listen("ko:detail", "저는 마리아예요. 스페인 사람이에요.", h("¿De dónde es María?"), [
    ["스페인", h("«스페인 사람이에요»: es española.")],
    ["한국", h("El coreano es Jihun.")],
    ["멕시코", h("No se menciona México.")],
  ], 0),
  make.listen("ko:detail", "저는 회사원이에요.", h("¿Qué hace Jihun?"), [
    ["회사원이에요", h("회사원 = empleado de una empresa.")],
    ["학생이에요", h("La que estudia es María.")],
    ["선생님이에요", h("No dice que sea profesor.")],
  ], 0),
  make.cloze("ko:ieyo-yeyo", "저는 마리아___.", "예요", {
    diagnoses: [{ when: ["이에요"], why: h("¿«마리아» termina en consonante final?") }],
  }),
  make.cloze("ko:ieyo-yeyo", "저는 김지훈___.", "이에요", {
    diagnoses: [{ when: ["예요"], why: h("¿«훈» tiene consonante final?") }],
  }),
  make.cloze("ko:ieyo-yeyo", "저는 회사원___.", "이에요", {
    diagnoses: [{ when: ["예요"], why: h("¿«원» tiene consonante final?") }],
  }),
  make.dictation("ko:self-intro", "만나서 반갑습니다.", "만나서 반갑습니다"),
  make.listen("ko:question-where", "마리아 씨는 한국어를 어디에서 배워요?", h("¿Qué pregunta Jihun?"), [
    ["한국어를 어디에서 배우는지", h("«어디에서» pregunta por el lugar.")],
    ["한국어를 언제 배우는지", h("«Cuándo» sería 언제.")],
    ["한국어를 왜 배우는지", h("«Por qué» sería 왜.")],
  ], 0),
  make.listen("ko:detail", "세종학당에서 배워요. 일주일에 두 번 가요.", h("¿Cuántas veces va a clase por semana?"), [
    ["두 번", h("«두 번»: dos veces.")],
    ["세 번", h("세 번 serían tres veces.")],
    ["한 번", h("한 번 sería una vez.")],
  ], 0),
  make.order("ko:self-intro", ["저는", "스페인", "사람이에요"]),
  make.dictation("ko:question-where", "한국어를 어디에서 배워요?", "한국어를 어디에서 배워요"),
  make.transform("ko:ieyo-yeyo", h("Cambia la profesión por 의사 (médico) y ajusta la terminación."), "저는 학생이에요.", "저는 의사예요", {
    diagnoses: [{ when: ["저는 의사이에요"], why: h("¿«의사» termina en consonante final?") }],
  }),
  make.listen("ko:gist", undefined, h("¿Qué tipo de conversación es?"), [
    ["처음 만나서 자기소개를 하는 대화", h("Se saludan y se presentan por primera vez.")],
    ["친구에게 길을 묻는 대화", h("Nadie pregunta por una dirección.")],
    ["가게에서 물건을 사는 대화", h("No hay compras.")],
  ], 0),
]);
