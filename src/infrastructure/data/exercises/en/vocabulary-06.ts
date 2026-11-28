import { h, stageExercises } from "../build";

export default stageExercises({
  language: "en", skill: "vocabulary", stageId: "en-vocabulary-06", level: 2,
  task: { chunks: ["lead to", "as a result"] },
  concepts: {
    "en:cause-nouns": {
      q: h("¿La palabra nombra algo que impide, que explica o que influye?", "Does the word name something that blocks, explains or influences?"),
      x: h("Barrier / obstacle = algo que impide (a barrier to). Reason = una explicación (the reason for). Factor = algo que influye (a factor in).", "Barrier / obstacle = something that blocks (a barrier to). Reason = an explanation (the reason for). Factor = something that influences (a factor in)."),
    },
    "en:cause-verbs": {
      q: h("¿Qué preposición pide la expresión de causa o de resultado?", "Which preposition does the cause or result expression need?"),
      x: h("Lead to + resultado; result in + resultado; be due to + causa. «Lead in» o «due of» son incorrectos.", "Lead to + result; result in + result; be due to + cause. 'Lead in' or 'due of' are wrong."),
    },
    "en:effect-words": {
      q: h("¿Necesitas un nombre o un verbo? ¿Introduces una consecuencia?", "Do you need a noun or a verb? Are you introducing a consequence?"),
      x: h("Effect e impact son nombres (an effect on, an impact on); affect es el verbo (affect attendance). «As a result» abre la frase con la consecuencia.", "Effect and impact are nouns (an effect on, an impact on); affect is the verb (affect attendance). 'As a result' opens the sentence with the consequence."),
    },
  },
}, (make) => [
  make.cloze("en:cause-nouns", "Limited transport was a major ___ to evening attendance.", ["barrier", "obstacle"], {
    diagnoses: [{ when: ["reason"], why: h("Algo que impide asistir, ¿es una razón o una barrera?", "Something that stops people attending: a reason or a barrier?") }],
  }),
  make.cloze("en:cause-verbs", "Better lighting may ___ to higher attendance.", "lead", {
    diagnoses: [{ when: ["result"], why: h("¿«Result» va con «to» o con «in»?", "Does 'result' take 'to' or 'in'?") }],
  }),
  make.cloze("en:cause-verbs", "The changes ___ in faster replies.", "resulted", {
    diagnoses: [{ when: ["led"], why: h("¿«Lead» va con «in» o con «to»?", "Does 'lead' take 'in' or 'to'?") }],
  }),
  make.cloze("en:effect-words", "The new policy had a strong ___ on attendance.", ["impact", "effect"], {
    diagnoses: [{ when: ["affect"], why: h("Después de «a strong», ¿necesitas un nombre o un verbo?", "After 'a strong', do you need a noun or a verb?") }],
  }),
  make.choice("en:effect-words", h("«The weather can ___ attendance.» ¿Qué palabra falta?", "'The weather can ___ attendance.' Which word is missing?"), [
    ["affect", h("Tras «can» va un verbo: affect.", "'Can' needs a verb: affect.")],
    ["effect", h("Es el nombre, no el verbo.", "It is the noun, not the verb.")],
    ["effective", h("Es un adjetivo.", "It is an adjective.")],
  ], 0),
  make.choice("en:cause-nouns", h("¿Qué frase es correcta?", "Which sentence is correct?"), [
    ["Cost is a key factor in choosing a university.", h("«A factor in» + -ing.", "'A factor in' + -ing.")],
    ["Cost is a key factor of choose a university.", h("Preposición incorrecta y verbo sin -ing.", "Wrong preposition and no -ing.")],
    ["Cost factors key in choosing.", h("El orden de palabras no funciona.", "The word order does not work.")],
  ], 0),
  make.match("en:cause-verbs", h("Une cada expresión con su significado.", "Match each expression with its meaning."), [["lead to", "provocar"], ["due to", "debido a"], ["as a result", "como resultado"]]),
  make.transform("en:effect-words", h("Une las dos frases con «As a result».", "Join the two sentences with 'As a result'."), "The bus route changed. Attendance fell.", ["The bus route changed. As a result, attendance fell", "The bus route changed; as a result, attendance fell"]),
  make.spot("en:cause-verbs", ["The", "delay", "was", "due", "of", "the", "storm."], 4, "to"),
  make.order("en:cause-verbs", ["High", "costs", "can", "lead", "to", "fewer", "applications"]),
  make.translate("en:cause-nouns", "La falta de tiempo es un obstáculo importante.", ["Lack of time is a major obstacle", "Lack of time is an important obstacle", "A lack of time is a major obstacle", "The lack of time is a major obstacle", "Lack of time is a major barrier", "Lack of time is a significant obstacle"]),
  make.cloze("en:cause-verbs", "The event was cancelled ___ to bad weather.", "due", {
    diagnoses: [{ when: ["because"], why: h("«Because» pide «of»: ¿qué palabra va sola con «to»?", "'Because' needs 'of': which word goes with 'to'?") }],
  }),
]);
