import { h, stageExercises } from "../build";

export default stageExercises({
  language: "en", skill: "writing", stageId: "en-writing-06", level: 2,
  task: { chunks: ["could", "so that"] },
  concepts: {
    "en:proposal": {
      q: h("¿Es una propuesta (algo posible) o una condición con «if»?", "Is it a proposal (something possible) or a condition with 'if'?"),
      x: h("Para proponer: could, would o might + verbo («could reduce»). En la condición con «if» no va «would»: «If the university offered…, students would adapt».", "To propose: could, would or might + verb ('could reduce'). The 'if' clause does not take 'would': 'If the university offered…, students would adapt'."),
    },
    "en:cause": {
      q: h("¿Lo que sigue es una frase con verbo o solo un nombre?", "Is it followed by a clause with a verb, or only by a noun?"),
      x: h("«Because» + frase con verbo («because the rules are unclear»); «because of» y «due to» + nombre («because of the language barrier»).", "'Because' + clause with a verb ('because the rules are unclear'); 'because of' and 'due to' + noun ('because of the language barrier')."),
    },
    "en:purpose": {
      q: h("¿Dices para qué sirve la acción? ¿Detrás va un verbo solo o una frase con sujeto?", "Are you saying what the action is for? Is it followed by a bare verb or a clause with a subject?"),
      x: h("Propósito: to + verbo («to answer questions») o «so that» + sujeto + verbo («so that students know»). No digas «for answer».", "Purpose: to + verb ('to answer questions') or 'so that' + subject + verb ('so that students know'). Do not say 'for answer'."),
    },
    "en:articles": {
      q: h("¿Hablas de algo en general, de algo concreto o de uno entre muchos?", "Are you talking about something in general, something specific, or one among many?"),
      x: h("Generalizaciones: sin artículo y en plural («Students need…»). Uno entre muchos: «a» («a student», «a common problem»). «The», solo para algo concreto ya conocido.", "Generalisations: no article, plural ('Students need…'). One among many: 'a' ('a student', 'a common problem'). 'The' only for something specific and known."),
    },
  },
}, (make) => [
  make.cloze("en:proposal", "A peer-mentoring scheme ___ reduce early isolation.", ["could", "would", "might", "can"], {
    diagnoses: [{ when: ["will"], why: h("¿Afirmas un hecho seguro o propones algo posible?", "Are you stating a certain fact or proposing something possible?") }],
  }),
  make.cloze("en:cause", "Many students feel isolated ___ the language barrier.", ["because of", "due to", "owing to"], {
    diagnoses: [{ when: ["because"], why: h("¿Detrás viene una frase completa o solo un nombre?", "Is it followed by a full clause or only by a noun?") }],
  }),
  make.cloze("en:purpose", "The university should create a checklist ___ students know what to do first.", ["so that", "so"]),
  make.cloze("en:purpose", "Mentors meet students weekly ___ answer practical questions.", ["to", "in order to", "so as to"], {
    diagnoses: [{ when: ["for"], why: h("¿«For» puede ir delante de un verbo sin -ing?", "Can 'for' come before a bare verb?") }],
  }),
  make.spot("en:articles", ["She", "is", "student", "at", "Seoul", "National", "University."], 2, "a student"),
  make.choice("en:articles", h("¿Qué frase es correcta para una afirmación general?", "Which sentence is correct for a general statement?"), [
    ["Students need clear information.", h("General: plural y sin artículo.", "General: plural, no article.")],
    ["The students need clear information.", h("Habla de un grupo concreto, no de los estudiantes en general.", "It refers to a specific group, not students in general.")],
    ["Student need clear information.", h("Falta el plural (o «a»).", "The plural (or 'a') is missing.")],
  ], 0),
  make.transform("en:cause", h("Reescribe la frase con «because».", "Rewrite the sentence with 'because'."), "Many students struggle due to unclear rules.", ["Many students struggle because the rules are unclear", "Many students struggle because rules are unclear"]),
  make.spot("en:proposal", ["If", "the", "university", "would", "offer", "mentors,", "students", "would", "adapt", "faster."], 3, "offered"),
  make.order("en:purpose", ["Mentors", "meet", "students", "to", "answer", "questions"]),
  make.translate("en:proposal", "Un programa de mentores podría reducir el aislamiento.", [
    "A mentoring programme could reduce isolation", "A mentoring program could reduce isolation", "A mentoring scheme could reduce isolation",
    "A mentorship programme could reduce isolation", "A mentorship program could reduce isolation",
  ]),
  make.choice("en:cause", h("¿Qué propuesta explica cómo funciona la solución?", "Which proposal explains how the solution works?"), [
    ["A buddy system could help because each new student has a regular contact.", h("Propone y explica el mecanismo con «because».", "It proposes and explains the mechanism with 'because'.")],
    ["The university should help students.", h("No dice cómo ni por qué.", "It says neither how nor why.")],
    ["Students have many problems and it is sad.", h("Describe un problema, pero no propone nada.", "It describes a problem but proposes nothing.")],
  ], 0),
  make.cloze("en:articles", "Isolation is ___ common problem in the first month.", "a"),
]);
