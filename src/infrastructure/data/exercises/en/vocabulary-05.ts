import { h, stageExercises } from "../build";

export default stageExercises({
  language: "en", skill: "vocabulary", stageId: "en-vocabulary-05", level: 2,
  task: { chunks: ["according to"] },
  concepts: {
    "en:reporting-strength": {
      q: h("¿Los datos demuestran algo con seguridad o solo lo apoyan?", "Does the data prove something for certain, or only support it?"),
      x: h("Fuerza de los verbos: suggest e indicate (apoyan), show (muestra con claridad), prove (demuestra sin duda). Con un estudio pequeño, mejor suggest o indicate.", "Verb strength: suggest and indicate (support), show (makes it clear), prove (beyond doubt). For a small study, prefer suggest or indicate."),
    },
    "en:reporting-patterns": {
      q: h("¿Introduces la opinión de un autor o la fuente de un dato?", "Are you introducing an author's opinion or the source of a fact?"),
      x: h("Para atribuir una opinión: «The author argues that…», «claims that…». Para la fuente: «According to the report, …». «Says» es correcto, pero poco académico.", "To attribute an opinion: 'The author argues that…', 'claims that…'. For the source: 'According to the report, …'. 'Says' is correct but not academic."),
    },
    "en:academic-register": {
      q: h("¿La palabra suena coloquial o propia de un texto académico?", "Does the word sound informal, or right for an academic text?"),
      x: h("Registro académico: get → obtain, go up → increase, big → significant, get better → improve. El pasado de «rise» es «rose».", "Academic register: get → obtain, go up → increase, big → significant, get better → improve. The past of 'rise' is 'rose'."),
    },
  },
}, (make) => [
  make.cloze("en:reporting-strength", "The survey results ___ that students value timely feedback.", ["indicate", "suggest", "show"], {
    diagnoses: [{ when: ["prove", "proves"], why: h("¿Una encuesta lo demuestra sin duda o lo apoya?", "Does one survey prove it beyond doubt, or support it?") }],
  }),
  make.cloze("en:reporting-patterns", "___ to the report, demand has grown.", "according"),
  make.cloze("en:reporting-patterns", "The author ___ that exams should be optional.", ["argues", "claims", "maintains", "contends"], {
    prompt: h("Completa con un verbo académico para presentar una opinión.", "Fill in an academic verb that presents an opinion."),
    diagnoses: [{ when: ["says"], why: h("Es correcto, pero ¿hay un verbo más académico?", "It is correct, but is there a more academic verb?") }],
  }),
  make.choice("en:reporting-strength", h("¿Qué verbo es demasiado fuerte para una encuesta pequeña?", "Which verb is too strong for one small survey?"), [
    ["proves", h("Correcto: afirma una certeza que una encuesta pequeña no da.", "Right: it claims certainty a small survey cannot give.")],
    ["suggests", h("Es prudente: presenta el resultado como una posibilidad.", "It is cautious: it presents the result as a possibility.")],
    ["indicates", h("Señala una tendencia sin afirmar certeza: encaja.", "It points to a trend without claiming certainty: it fits.")],
  ], 0),
  make.choice("en:academic-register", h("¿Qué frase es más académica?", "Which sentence is more academic?"), [
    ["The number of applicants increased significantly.", h("Vocabulario formal y preciso.", "Formal, precise vocabulary.")],
    ["Loads more people applied.", h("«Loads» es coloquial.", "'Loads' is informal.")],
    ["The applicants went up a lot.", h("«Went up a lot» es coloquial.", "'Went up a lot' is informal.")],
  ], 0),
  make.transform("en:academic-register", h("Hazla más académica.", "Make it more academic."), "The results got better.", ["The results improved", "The results have improved"]),
  make.transform("en:reporting-patterns", h("Reescríbela con «According to».", "Rewrite it with 'According to'."), "The report says demand has grown.", "According to the report, demand has grown"),
  make.match("en:academic-register", h("Une cada palabra académica con su equivalente informal.", "Match each academic word with its informal equivalent."), [["obtain", "get"], ["significant", "big"], ["increase", "go up"]]),
  make.spot("en:academic-register", ["The", "data", "suggest", "that", "prices", "rised."], 5, "rose"),
  make.order("en:reporting-strength", ["The", "results", "indicate", "a", "clear", "trend"]),
  make.translate("en:reporting-patterns", "Según el estudio, la mayoría de los estudiantes trabaja.", ["According to the study, most students work", "According to the study, the majority of students work"]),
  make.cloze("en:academic-register", "We need to ___ more data before deciding. (get)", ["obtain", "collect", "gather"]),
]);
