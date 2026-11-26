import { h, stageExercises } from "../build";

const script = "옛날 옛날에 백설공주라는 공주가 살았어요. 새 왕비는 백설공주를 싫어했어요. 그래서 공주는 숲으로 도망갔어요. 숲속에서 일곱 난쟁이를 만났어요. 어느 날 왕비가 독이 든 사과를 주었어요. 공주는 사과를 먹고 깊이 잠들었어요. 그때 왕자가 와서 공주를 깨웠어요. 그 후에 두 사람은 행복하게 살았어요.";

export default stageExercises({
  language: "ko", skill: "listening", stageId: "ko-listening-06", level: 2,
  input: { audio: script, source: h("Un cuento tradicional contado de nuevo con frases sencillas.") },
  task: {
    prompt: "이야기를 한두 문장으로 요약하세요. 공주에게 어떤 문제가 있었고, 이야기는 어떻게 끝났나요?",
    checklist: ["문제와 결말을 모두 씀", "순서를 나타내는 말을 하나 사용함", "들은 문장을 그대로 베끼지 않음"],
  },
  concepts: {
    "ko:gist": {
      q: h("¿Qué problema tiene la princesa y cómo se resuelve?"),
      x: h("La idea principal recorre el cuento: la princesa huye del peligro, cae en un sueño profundo y el príncipe la despierta; al final viven felices."),
    },
    "ko:story-markers": {
      q: h("¿Esa expresión abre la historia, trae un suceso nuevo o la cierra?"),
      x: h("Marcadores de cuento: 옛날 옛날에 (érase una vez) abre, 어느 날 (un día) trae un suceso nuevo, 그때 (entonces) y 그 후에 (después) hacen avanzar hasta el final."),
    },
    "ko:geuraeseo": {
      q: h("¿La segunda frase es la consecuencia de la primera?"),
      x: h("그래서 (por eso) abre una frase que es consecuencia de la anterior; 하지만 (pero) la contradice. Dentro de una frase, -아서/-어서 da la causa: 싫어해서."),
    },
    "ko:go-sequence": {
      q: h("¿Las dos acciones van una detrás de otra?"),
      x: h("-고 encadena acciones en orden: 먹고 잠들었어요 (comió y se durmió). El tiempo pasado va solo en el último verbo."),
    },
  },
}, (make) => [
  make.listen("ko:gist", undefined, h("¿De qué trata el cuento?"), [
    ["숲으로 도망간 공주가 위험을 이기는 이야기", h("Huye, sobrevive al peligro y acaba feliz.")],
    ["왕비가 공주를 도와주는 이야기", h("La reina quiere hacerle daño.")],
    ["난쟁이들이 왕이 되는 이야기", h("Los enanitos no se convierten en reyes.")],
  ], 0),
  make.listen("ko:geuraeseo", "새 왕비는 백설공주를 싫어했어요. 그래서 공주는 숲으로 도망갔어요.", h("¿Por qué huyó la princesa?"), [
    ["왕비가 공주를 싫어해서", h("Es la causa que precede a 그래서.")],
    ["숲이 아름다워서", h("El bosque no se describe.")],
    ["난쟁이를 만나고 싶어서", h("A los enanitos los conoce después.")],
  ], 0),
  make.cloze("ko:geuraeseo", "왕비는 공주를 싫어했어요. ___ 공주는 숲으로 도망갔어요.", "그래서", {
    audio: "왕비는 공주를 싫어했어요. 그래서 공주는 숲으로 도망갔어요.",
    diagnoses: [{ when: ["하지만", "그런데"], why: h("¿La segunda frase es consecuencia de la primera o la contradice?") }],
  }),
  make.cloze("ko:go-sequence", "공주는 사과를 먹___ 깊이 잠들었어요.", "고", { audio: "공주는 사과를 먹고 깊이 잠들었어요." }),
  make.transform("ko:go-sequence", h("Une las dos frases con -고."), "공주는 사과를 먹었어요. 잠들었어요.", "공주는 사과를 먹고 잠들었어요"),
  make.listen("ko:story-markers", "어느 날 왕비가 독이 든 사과를 주었어요.", h("¿Qué indica 어느 날 en el cuento?"), [
    ["새로운 사건이 시작돼요", h("Un día ocurre algo nuevo.")],
    ["이야기가 끝나요", h("El final llega con 그 후에.")],
    ["매일 일어나는 일이에요", h("어느 날 es un día concreto, no todos los días.")],
  ], 0),
  make.dictation("ko:story-markers", "옛날 옛날에 공주가 살았어요.", "옛날 옛날에 공주가 살았어요"),
  make.dictation("ko:go-sequence", "공주는 사과를 먹고 깊이 잠들었어요.", "공주는 사과를 먹고 깊이 잠들었어요"),
  make.order("ko:story-markers", ["그 후에", "두 사람은", "행복하게", "살았어요"]),
  make.listen("ko:gist", "숲속에서 일곱 난쟁이를 만났어요.", h("¿A quién conoce en el bosque?"), [
    ["일곱 난쟁이", h("Siete enanitos.")],
    ["왕자", h("El príncipe llega al final.")],
    ["왕비", h("La reina se queda en el castillo.")],
  ], 0),
  make.match("ko:story-markers", h("Une cada expresión con su sentido."), [["옛날 옛날에", "Érase una vez"], ["어느 날", "Un día"], ["그 후에", "Después de eso"]]),
  make.listen("ko:gist", "그 후에 두 사람은 행복하게 살았어요.", h("¿Cómo termina el cuento?"), [
    ["두 사람은 행복하게 살았어요", h("Final feliz para los dos.")],
    ["왕비가 이겼어요", h("La reina no gana.")],
    ["공주가 숲에 남았어요", h("No se dice que se quede en el bosque.")],
  ], 0),
]);
