import { h, stageExercises } from "../build";

export default stageExercises({
  language: "en", skill: "vocabulary", stageId: "en-vocabulary-01", level: 1,
  task: { chunks: ["make", "take"] },
  concepts: {
    "en:make": {
      q: h("¿Creas o produces algo nuevo con esa acción, como una decisión, un plan o un error?", "Are you creating or producing something new, like a decision, a plan or a mistake?"),
      x: h("Make = crear o producir: make a decision, make a mistake, make a suggestion, make progress. Las traducciones «tomar una decisión» o «hacer un error» engañan.", "Make = create or produce: make a decision, make a mistake, make a suggestion, make progress. Spanish 'tomar una decisión' or 'hacer un error' mislead."),
    },
    "en:do": {
      q: h("¿Es una tarea, un trabajo o una actividad general?", "Is it a task, a piece of work or a general activity?"),
      x: h("Do = tareas y actividades: do homework, do research, do your best, do the shopping.", "Do = tasks and activities: do homework, do research, do your best, do the shopping."),
    },
    "en:take": {
      q: h("¿Coges, aceptas o participas en algo?", "Are you picking up, accepting or joining in something?"),
      x: h("Take = coger, aceptar o participar: take a seat, take notes, take part, take an exam.", "Take = pick up, accept or join in: take a seat, take notes, take part, take an exam."),
    },
  },
}, (make) => [
  make.cloze("en:make", "The team needs to ___ a decision before it can act.", "make", {
    diagnoses: [{ when: ["take", "do"], why: h("¿Qué verbo va con «decision» en inglés, aunque en español se «tome»?", "Which verb goes with 'decision' in English?") }],
  }),
  make.cloze("en:do", "I need to ___ my homework tonight.", "do", {
    diagnoses: [{ when: ["make"], why: h("¿Los deberes se crean o se hacen como tarea?", "Is homework something you create, or a task you do?") }],
  }),
  make.cloze("en:take", "Please ___ a seat; the interview starts soon.", "take", {
    diagnoses: [{ when: ["make", "have"], why: h("¿Qué verbo va con «a seat» para «sentarse»?", "Which verb goes with 'a seat' to mean sitting down?") }],
  }),
  make.cloze("en:make", "Can I ___ a suggestion?", "make", {
    diagnoses: [{ when: ["do"], why: h("¿Una sugerencia es una tarea o algo que produces?", "Is a suggestion a task or something you produce?") }],
  }),
  make.cloze("en:take", "She will ___ part in the debate.", "take"),
  make.choice("en:make", h("¿Qué combinación es correcta?", "Which combination is correct?"), [
    ["make a mistake", h("Los errores se «hacen» con make.", "Mistakes take 'make'.")],
    ["do a mistake", h("Calco del español «hacer un error».", "A calque of Spanish 'hacer un error'.")],
    ["take a mistake", h("«Take» no va con «mistake».", "'Take' does not go with 'mistake'.")],
  ], 0),
  make.choice("en:do", h("¿Qué combinación es correcta?", "Which combination is correct?"), [
    ["do research", h("La investigación es una actividad: do.", "Research is an activity: do.")],
    ["make research", h("Calco de «hacer una investigación».", "A calque of 'hacer una investigación'.")],
    ["take research", h("«Take» no va con «research».", "'Take' does not go with 'research'.")],
  ], 0),
  make.match("en:take", h("Une cada expresión con su verbo.", "Match each expression with its verb."), [["a decision", "make"], ["your best", "do"], ["notes", "take"]]),
  make.transform("en:make", h("Cambia «decide» por una expresión con «make».", "Replace 'decide' with an expression using 'make'."), "We need to decide today.", "We need to make a decision today"),
  make.spot("en:make", ["I", "did", "a", "mistake", "in", "the", "form."], 1, "made"),
  make.translate("en:take", "Tomé apuntes durante la clase.", ["I took notes during the class", "I took notes during class", "I took notes in class", "I took notes in the class"]),
  make.order("en:take", ["Please", "take", "a", "seat"]),
]);
