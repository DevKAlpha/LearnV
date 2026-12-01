import { h, stageExercises } from "../build";

export default stageExercises({
  language: "ko", skill: "writing", stageId: "ko-writing-01", level: 1,
  task: { chunks: ["그리고"] },
  concepts: {
    "ko:object-particle": {
      q: h("¿La palabra delante de la partícula termina en consonante final (받침)?"),
      x: h("Objeto directo: 을 tras consonante final (빵을, 책을) y 를 tras vocal (커피를, 한국어를)."),
    },
    "ko:topic-subject": {
      q: h("¿Presentas el tema (o un contraste) o señalas quién o qué aparece como información nueva?"),
      c: h("¿La palabra delante de la partícula termina en consonante final?"),
      x: h("은/는 marca el tema o un contraste (저는…, 이것은…); 이/가, el sujeto como información nueva (학생이 많아요, 친구가 와요). Tras consonante: 은/이; tras vocal: 는/가."),
    },
    "ko:go-and": {
      q: h("¿Quieres sumar dos acciones o dos frases con el mismo peso?"),
      x: h("-고 une dos acciones o hechos en una frase (공부하고, 마시고). 그리고 hace lo mismo al principio de una frase nueva; 그래서 sería «por eso»."),
    },
  },
}, (make) => [
  make.cloze("ko:object-particle", "저는 매일 한국어___ 공부해요.", "를", {
    diagnoses: [{ when: ["을"], why: h("¿«한국어» termina en consonante final?") }],
  }),
  make.cloze("ko:object-particle", "아침에 빵___ 먹어요.", "을", {
    diagnoses: [{ when: ["를"], why: h("¿«빵» tiene consonante final?") }],
  }),
  make.cloze("ko:topic-subject", "제 이름___ 마리아예요.", "은", {
    diagnoses: [{ when: ["는"], why: h("¿«름» tiene consonante final?") }, { when: ["이"], why: h("¿Presentas el tema de la frase o un sujeto nuevo?") }],
  }),
  make.cloze("ko:topic-subject", "도서관에 학생___ 많아요.", "이", {
    diagnoses: [{ when: ["가"], why: h("¿«생» tiene consonante final?") }, { when: ["은"], why: h("¿Es el tema de la frase o lo que hay (información nueva)?") }],
  }),
  make.cloze("ko:topic-subject", "오늘 친구___ 와요.", "가", {
    diagnoses: [{ when: ["이"], why: h("¿«구» tiene consonante final?") }],
  }),
  make.choice("ko:topic-subject", h("Quieres decir «Yo, en cambio, estudio coreano», en contraste con otra persona. ¿Qué forma usas?"), [
    ["저는", h("는 marca el tema y el contraste.")],
    ["제가", h("가 pone el foco en quién lo hace, no en un contraste.")],
    ["저를", h("를 marca el objeto, no el sujeto.")],
  ], 0),
  make.transform("ko:go-and", h("Une las dos frases con -고."), "저는 한국어를 공부해요. 친구는 영어를 공부해요.", "저는 한국어를 공부하고 친구는 영어를 공부해요"),
  make.spot("ko:object-particle", ["저는", "커피을", "좋아해요."], 1, "커피를"),
  make.spot("ko:topic-subject", ["이것는", "제", "책이에요."], 0, "이것은"),
  make.order("ko:go-and", ["저는", "책을", "읽고", "잠을", "자요"]),
  make.translate("ko:go-and", "Bebo café y leo un libro.", ["커피를 마시고 책을 읽어요", "저는 커피를 마시고 책을 읽어요"]),
  make.cloze("ko:go-and", "저는 학생이에요. ___ 회사에서도 일해요.", "그리고", {
    diagnoses: [{ when: ["그래서"], why: h("¿Trabajar es consecuencia de ser estudiante, o un dato más?") }],
  }),
]);
