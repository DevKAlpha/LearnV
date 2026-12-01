import { h, stageExercises } from "../build";

export default stageExercises({
  language: "en", skill: "writing", stageId: "en-writing-02", level: 1,
  task: { chunks: ["when", "within"] },
  concepts: {
    "en:evidence": {
      q: h("¿La frase cuenta lo que hiciste y lo que pasó, o solo te describe con adjetivos?", "Does the sentence say what you did and what happened, or only describe you with adjectives?"),
      x: h("La evidencia es una acción y un resultado comprobable: cifras, plazos, cambios. Los adjetivos sobre uno mismo («proactive», «responsible») no prueban nada.", "Evidence is an action and a checkable result: numbers, deadlines, changes. Adjectives about yourself ('proactive', 'responsible') prove nothing."),
    },
    "en:past-simple": {
      q: h("¿La acción terminó en el pasado? ¿El verbo es regular o irregular?", "Did the action finish in the past? Is the verb regular or irregular?"),
      x: h("Para logros terminados usa el pasado simple: compared, chose, led, organised. Repasa los irregulares frecuentes: lead → led, choose → chose.", "For finished achievements use the past simple: compared, chose, led, organised. Review common irregulars: lead → led, choose → chose."),
    },
    "en:time-limit": {
      q: h("¿Indicas el plazo en el que terminaste algo o el momento en que ocurrió?", "Are you giving the time it took to finish something, or the moment it happened?"),
      x: h("«Within two days» o «in two days» = en un plazo de dos días. «During» va con un periodo con nombre: «during the summer».", "'Within two days' or 'in two days' = inside a two-day limit. 'During' goes with a named period: 'during the summer'."),
    },
    "en:false-friends": {
      q: h("¿Esa palabra inglesa significa lo mismo que su parecida en español?", "Does that English word mean the same as the similar Spanish word?"),
      c: h("¿Qué querías decir exactamente en español?", "What exactly did you mean in Spanish?"),
      x: h("Falsos amigos: «career» = trayectoria profesional (la carrera es «degree»); «actually» = en realidad («actualmente» es «currently»); «sensible» = sensato; «realise» = darse cuenta.", "False friends: 'career' = working life (a university course is a 'degree'); 'actually' = in fact; 'sensible' = reasonable; 'realise' = become aware (to do a project is 'carry out')."),
    },
  },
}, (make) => [
  make.choice("en:evidence", h("¿Qué frase demuestra iniciativa con evidencia?", "Which sentence shows initiative with evidence?"), [
    ["When our supplier cancelled, I compared three alternatives and signed a new one in two days.", h("Acción, plazo y resultado: se puede comprobar.", "Action, deadline and result: it can be checked.")],
    ["I am a very proactive and responsible person.", h("Solo adjetivos: no muestra ninguna acción.", "Only adjectives: it shows no action.")],
    ["Everyone says I always solve problems.", h("Una opinión ajena y un «always» sin pruebas.", "Other people's opinion and an unproven 'always'.")],
  ], 0),
  make.choice("en:evidence", h("¿Qué detalle hace comprobable «I improved the club's results»?", "Which detail makes 'I improved the club's results' verifiable?"), [
    ["Membership grew from 12 to 30 students in one term.", h("Cifras y plazo: un resultado medible.", "Numbers and a time frame: a measurable result.")],
    ["It was a really amazing experience.", h("Valora la experiencia, pero no da un resultado.", "It judges the experience but gives no result.")],
    ["I worked very, very hard.", h("Esfuerzo sin resultado: no se puede comprobar.", "Effort without a result: nothing to check.")],
  ], 0),
  make.transform("en:past-simple", h("Pon los verbos en pasado.", "Put the verbs into the past."), "I compare three offers and choose the cheapest.", ["I compared three offers and chose the cheapest", "I compared three offers and chose the cheapest one"], {
    diagnoses: [{ includes: "choosed", why: h("¿«Choose» es regular o irregular?", "Is 'choose' regular or irregular?") }],
  }),
  make.cloze("en:past-simple", "Last year I ___ (lead) a team of five students.", "led", {
    diagnoses: [{ when: ["leaded"], why: h("¿«Lead» forma el pasado con -ed?", "Does 'lead' form its past with -ed?") }],
  }),
  make.cloze("en:time-limit", "We found a new supplier ___ two days.", ["within", "in"], {
    diagnoses: [{ when: ["during"], why: h("¿«During» va con una cantidad de tiempo o con un periodo con nombre?", "Does 'during' go with an amount of time or with a named period?") }],
  }),
  make.spot("en:false-friends", ["I", "want", "to", "study", "the", "career", "of", "economics."], 5, "degree"),
  make.spot("en:false-friends", ["Actually", "I", "am", "in", "my", "final", "year", "of", "school."], 0, "Currently", {
    prompt: h("Quieres decir «Actualmente estoy en último curso». Encuentra el falso amigo y corrígelo.", "You mean 'At present I am in my final year'. Find the false friend and correct it."),
  }),
  make.choice("en:false-friends", h("¿Qué palabra significa «sensato»?", "Which word means 'reasonable, practical'?"), [
    ["sensible", h("«Sensible» en inglés es sensato.", "'Sensible' means reasonable.")],
    ["sensitive", h("«Sensitive» es sensible (que se emociona o se daña fácilmente).", "'Sensitive' means easily hurt or moved.")],
    ["sensual", h("Significa algo muy distinto: relativo a los sentidos.", "It means something else: related to the senses.")],
  ], 0),
  make.order("en:evidence", ["I", "negotiated", "a", "new", "contract", "in", "two", "days"]),
  make.translate("en:past-simple", "El año pasado organicé un taller para veinte estudiantes.", [
    "Last year I organised a workshop for twenty students", "Last year I organized a workshop for twenty students",
    "Last year I organised a workshop for 20 students", "Last year I organized a workshop for 20 students",
  ]),
  make.cloze("en:evidence", "Attendance rose ___ 40% to 65%.", "from"),
  make.transform("en:false-friends", h("Cambia el falso amigo: quieres decir «Realicé un proyecto sobre reciclaje».", "Replace the false friend: you mean you did a project on recycling."), "I realised a project about recycling.", [
    "I carried out a project about recycling", "I did a project about recycling", "I completed a project about recycling",
    "I carried out a project on recycling", "I did a project on recycling", "I completed a project on recycling",
  ], {
    diagnoses: [{ includes: "realised", why: h("¿«Realise» significa hacer algo o darse cuenta de algo?", "Does 'realise' mean to do something or to become aware of it?") }],
  }),
]);
