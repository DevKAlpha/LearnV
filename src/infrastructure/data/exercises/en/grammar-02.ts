import { h, stageExercises } from "../build";

export default stageExercises({
  language: "en", skill: "grammar", stageId: "en-grammar-02", level: 1,
  task: { chunks: ["yesterday", "yet"] },
  concepts: {
    "en:past-finished": {
      q: h("¿Aparece un momento terminado: yesterday, last week, in 2022?", "Is there a finished moment: yesterday, last week, in 2022?"),
      x: h("Con un tiempo terminado y concreto se usa el pasado simple: «I submitted it yesterday». El presente perfecto no va con yesterday ni last week.", "A finished, specific time takes the past simple: 'I submitted it yesterday'. The present perfect never goes with yesterday or last week."),
    },
    "en:present-perfect": {
      q: h("¿Importa el resultado ahora, sin decir cuándo pasó?", "Does the result matter now, without saying when it happened?"),
      x: h("Presente perfecto (have/has + participio) para un pasado con efecto ahora o sin momento concreto: already, just, yet, ever. «Yet» va en negativas y preguntas, al final.", "Present perfect (have/has + participle) for a past with an effect now, or with no specific time: already, just, yet, ever. 'Yet' goes in negatives and questions, at the end."),
    },
    "en:irregular-past": {
      q: h("¿El verbo es regular o irregular? ¿Necesitas el pasado o el participio?", "Is the verb regular or irregular? Do you need the past form or the participle?"),
      x: h("Irregulares frecuentes: write – wrote – written; send – sent – sent; go – went – gone/been. Tras «did» va el verbo base y tras «have», el participio: did you finish, have been.", "Common irregulars: write – wrote – written; send – sent – sent; go – went – gone/been. 'Did' takes the base verb and 'have' the participle: did you finish, have been."),
    },
  },
}, (make) => [
  make.cloze("en:past-finished", "I ___ (submit) the application yesterday.", "submitted", {
    diagnoses: [{ when: ["have submitted", "'ve submitted"], why: h("Con «yesterday», ¿el tiempo está terminado?", "With 'yesterday', is the time finished?") }],
  }),
  make.cloze("en:present-perfect", "I have not received confirmation ___.", "yet", {
    diagnoses: [{ when: ["already"], why: h("¿Qué palabra se usa al final de una frase negativa?", "Which word ends a negative sentence?") }],
  }),
  make.cloze("en:present-perfect", "She has ___ finished her essay, so she can relax.", ["already", "just"]),
  make.cloze("en:irregular-past", "We ___ (write) the report last week.", "wrote", {
    diagnoses: [{ when: ["writed", "written"], why: h("¿Necesitas el pasado o el participio de un verbo irregular?", "Do you need the past form or the participle of an irregular verb?") }],
  }),
  make.choice("en:past-finished", h("¿Qué frase es correcta?", "Which sentence is correct?"), [
    ["I lost my keys yesterday.", h("Momento terminado: pasado simple.", "Finished time: past simple.")],
    ["I have lost my keys yesterday.", h("El presente perfecto no va con «yesterday».", "The present perfect does not go with 'yesterday'.")],
    ["I lose my keys yesterday.", h("Es presente con un momento pasado.", "It is the present with a past time.")],
  ], 0),
  make.choice("en:present-perfect", h("¿Qué frase muestra un resultado en el presente?", "Which sentence shows a present result?"), [
    ["I have broken my phone, so I can't call you.", h("El efecto es ahora: no puedo llamarte.", "The effect is now: I cannot call you.")],
    ["I broke my phone in 2022.", h("Fecha terminada: un hecho pasado.", "Finished date: a past event.")],
    ["I break my phone often.", h("Es un hábito, no un resultado.", "It is a habit, not a result.")],
  ], 0),
  make.transform("en:present-perfect", h("Pásalo a presente perfecto con «just».", "Change it to the present perfect with 'just'."), "I finished the test.", ["I have just finished the test", "I've just finished the test"]),
  make.spot("en:irregular-past", ["I", "have", "went", "to", "Seoul", "twice."], 2, "been"),
  make.spot("en:irregular-past", ["Did", "you", "finished", "the", "form?"], 2, "finish"),
  make.order("en:present-perfect", ["Have", "you", "sent", "the", "email", "yet"]),
  make.translate("en:present-perfect", "Ya he enviado el formulario.", ["I have already sent the form", "I've already sent the form", "I have sent the form already", "I've sent the form already"]),
  make.match("en:irregular-past", h("Une cada verbo con su pasado.", "Match each verb with its past form."), [["write", "wrote"], ["send", "sent"], ["go", "went"]]),
]);
