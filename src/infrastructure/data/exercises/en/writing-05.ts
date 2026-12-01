import { h, stageExercises } from "../build";

export default stageExercises({
  language: "en", skill: "writing", stageId: "en-writing-05", level: 2,
  task: { chunks: ["since", "which is why"] },
  concepts: {
    "en:present-perfect": {
      q: h("¿La acción empezó en el pasado y sigue ahora? ¿Detrás viene un momento o una duración?", "Did the action start in the past and continue now? Is it followed by a point in time or a length of time?"),
      x: h("Presente perfecto para lo que empezó antes y sigue: «I have been interested since 2022». «Since» + momento; «for» + duración. El español usa presente («desde hace»); el inglés, no.", "Use the present perfect for what started before and continues: 'I have been interested since 2022'. 'Since' + point in time; 'for' + length of time. Spanish uses the present here; English does not."),
    },
    "en:verb-patterns": {
      q: h("¿Qué va justo antes: una preposición o un verbo como «want»?", "What comes right before it: a preposition, or a verb like 'want'?"),
      x: h("Tras preposición (in, about, forward to) va -ing: «interested in studying». Tras «want», «hope» o «plan» va to + verbo. «Enjoy» siempre lleva -ing.", "After a preposition (in, about, forward to) use -ing: 'interested in studying'. After 'want', 'hope' or 'plan' use to + verb. 'Enjoy' always takes -ing."),
    },
    "en:linking-ideas": {
      q: h("¿Qué expresión convierte una experiencia pasada en la razón de tu plan?", "Which expression turns a past experience into the reason for your plan?"),
      x: h("«Which is why», «this led me to» o «as a result» conectan lo que hiciste con lo que quieres estudiar: es el hilo que buscan los evaluadores.", "'Which is why', 'this led me to' or 'as a result' connect what you did with what you want to study: the thread reviewers look for."),
    },
    "en:specificity": {
      q: h("¿Qué frase podría escribir cualquier candidato y cuál solo tú?", "Which sentence could any applicant write, and which only you?"),
      x: h("La motivación convence con detalles propios: un proyecto, un resultado, una pregunta concreta. «Since I was young» o «it is famous» no muestran preparación.", "Motivation convinces with your own details: a project, a result, a precise question. 'Since I was young' or 'it is famous' show no preparation."),
    },
  },
}, (make) => [
  make.cloze("en:present-perfect", "I ___ (be) interested in trade since I joined the export club.", ["have been", "'ve been"], {
    diagnoses: [{ when: ["am", "was"], why: h("¿«Since» une el pasado con el presente?", "Does 'since' link the past with now?") }],
  }),
  make.cloze("en:present-perfect", "I have studied Korean ___ two years.", "for", {
    diagnoses: [{ when: ["since", "during"], why: h("¿Detrás viene un momento (2023) o una duración (two years)?", "Is it followed by a point in time (2023) or a length of time (two years)?") }],
  }),
  make.cloze("en:verb-patterns", "I am interested in ___ (study) cross-border strategy.", "studying", {
    diagnoses: [{ when: ["study", "to study"], why: h("¿Qué forma del verbo va después de una preposición como «in»?", "Which verb form follows a preposition like 'in'?") }],
  }),
  make.cloze("en:verb-patterns", "I want ___ (deepen) my knowledge of markets.", "to deepen", {
    diagnoses: [{ when: ["deepening", "deepen"], why: h("¿Qué pide «want» detrás: -ing o to + verbo?", "What does 'want' need after it: -ing or to + verb?") }],
  }),
  make.choice("en:specificity", h("¿Qué frase une lo que estudiaste con tu plan de forma concreta?", "Which sentence links past study and future plans specifically?"), [
    ["My export simulation showed me that I want to study cross-border strategy.", h("Una experiencia concreta lleva a un objetivo concreto.", "A concrete experience leads to a concrete goal.")],
    ["I have dreamed about this major since I was young.", h("Cualquiera podría decirlo: no muestra preparación.", "Anyone could say it: it shows no preparation.")],
    ["This university is famous, so I want to go there.", h("La fama no explica tu interés académico.", "Fame does not explain your academic interest.")],
  ], 0),
  make.transform("en:linking-ideas", h("Une las dos frases con «which is why».", "Join the two sentences with 'which is why'."), "My project analysed Korean exports. I want to study in Seoul.", ["My project analysed Korean exports, which is why I want to study in Seoul", "My project analyzed Korean exports, which is why I want to study in Seoul"]),
  make.spot("en:present-perfect", ["I", "study", "Korean", "since", "2023."], 1, "have studied"),
  make.spot("en:verb-patterns", ["I", "look", "forward", "to", "work", "with", "you."], 4, "working"),
  make.order("en:linking-ideas", ["This", "experience", "led", "me", "to", "choose", "economics"]),
  make.translate("en:present-perfect", "Vivo en Valencia desde 2020.", ["I have lived in Valencia since 2020", "I've lived in Valencia since 2020", "I have been living in Valencia since 2020", "I've been living in Valencia since 2020"], {
    diagnoses: [{ when: ["i live in valencia since 2020", "i am living in valencia since 2020"], why: h("¿Qué tiempo une en inglés el pasado con el presente?", "Which tense links the past with now in English?") }],
  }),
  make.choice("en:verb-patterns", h("¿Qué frase es correcta?", "Which sentence is correct?"), [
    ["I enjoy analysing data.", h("«Enjoy» va seguido de -ing.", "'Enjoy' is followed by -ing.")],
    ["I enjoy to analyse data.", h("«Enjoy» no admite to + verbo.", "'Enjoy' does not take to + verb.")],
    ["I enjoy analyse data.", h("Falta la forma -ing.", "The -ing form is missing.")],
  ], 0),
  make.transform("en:specificity", h("Hazla concreta: cambia «many things» por lo que va entre paréntesis.", "Make it specific: replace 'many things' with the words in brackets."), "The project taught me many things. (how to compare suppliers)", "The project taught me how to compare suppliers"),
]);
