import { h, stageExercises } from "../build";

export default stageExercises({
  language: "en", skill: "writing", stageId: "en-writing-03", level: 1,
  task: { chunks: ["moreover", "however"] },
  concepts: {
    "en:contrast-however": {
      q: h("¿La segunda idea añade algo, contrasta con la primera o es su consecuencia?", "Does the second idea add something, contrast with the first, or follow from it?"),
      x: h("«However» contrasta dos frases: va tras punto (o punto y coma) y con coma detrás. «Although» une las dos ideas dentro de una sola frase.", "'However' contrasts two sentences: it follows a full stop (or semicolon) and takes a comma. 'Although' joins both ideas inside one sentence."),
    },
    "en:addition": {
      q: h("¿La segunda frase suma otra ventaja del mismo tipo?", "Does the second sentence add another benefit of the same kind?"),
      x: h("«Moreover», «furthermore» e «in addition» añaden una idea en registro formal; van al inicio de la frase, con coma. «Also» al inicio suena informal en un texto académico.", "'Moreover', 'furthermore' and 'in addition' add an idea in a formal register; they open the sentence, with a comma. 'Also' at the start sounds informal in academic writing."),
    },
    "en:consequence": {
      q: h("¿La segunda parte es la consecuencia lógica de la primera?", "Is the second part the logical consequence of the first?"),
      x: h("«Therefore», «thus» y «consequently» presentan una consecuencia. Entre dos oraciones van tras punto o punto y coma, nunca solo con una coma.", "'Therefore', 'thus' and 'consequently' introduce a consequence. Between two clauses they follow a full stop or a semicolon, never just a comma."),
    },
    "en:reference": {
      q: h("¿A qué palabra anterior remite el pronombre? ¿Es singular o plural?", "Which earlier word does the pronoun point back to? Is it singular or plural?"),
      x: h("«This» resume una idea o un nombre singular; «these» va con plurales («these countries»). El referente tiene que quedar claro en la frase anterior.", "'This' sums up an idea or a singular noun; 'these' goes with plurals ('these countries'). The referent must be clear in the previous sentence."),
    },
  },
}, (make) => [
  make.cloze("en:contrast-however", "Exchanges are expensive. ___, grants can reduce the cost.", ["however", "nevertheless"]),
  make.cloze("en:addition", "The programme builds language skills. ___, it gives students teamwork experience.", ["moreover", "furthermore", "in addition", "what is more"], {
    prompt: h("Completa con un conector formal de adición.", "Fill in a formal connector of addition."),
    diagnoses: [{ when: ["also"], why: h("¿«Also» al principio de frase suena formal en un texto académico?", "Does 'Also' at the start of a sentence sound formal in academic writing?") }],
  }),
  make.cloze("en:consequence", "Both countries invest in technology; ___, joint projects are realistic.", ["therefore", "thus", "consequently", "as a result"]),
  make.choice("en:contrast-however", h("¿Qué frase está bien puntuada?", "Which sentence is punctuated correctly?"), [
    ["Costs are high. However, grants help.", h("Punto antes y coma después de «However».", "A full stop before and a comma after 'However'.")],
    ["Costs are high, however grants help.", h("Una coma sola no basta para unir dos oraciones con «however».", "A comma alone cannot join two clauses with 'however'.")],
    ["Costs are high however, grants help.", h("Falta el punto antes de «however».", "The full stop before 'however' is missing.")],
  ], 0),
  make.transform("en:contrast-however", h("Une las dos frases con «although».", "Join the two sentences with 'although'."), "Travel is expensive. Grants can help.", ["Although travel is expensive, grants can help", "Grants can help although travel is expensive", "Grants can help, although travel is expensive"]),
  make.spot("en:reference", ["Korea", "and", "Spain", "trade", "a", "lot.", "This", "countries", "share", "goals."], 6, "These"),
  make.choice("en:reference", h("En «Korean firms value training. This helps new staff adapt.», ¿a qué se refiere «This»?", "In 'Korean firms value training. This helps new staff adapt.', what does 'This' refer to?"), [
    ["Valuing training", h("«This» resume la idea anterior completa.", "'This' sums up the whole previous idea.")],
    ["Korean firms", h("Sería plural: «they» o «these firms».", "That would be plural: 'they' or 'these firms'.")],
    ["New staff", h("«New staff» aparece después de «This».", "'New staff' comes after 'This'.")],
  ], 0),
  make.order("en:addition", ["Moreover,", "it", "builds", "teamwork", "skills"]),
  // Two sentences: commas are not graded in typed answers, but the full stop is.
  make.transform("en:consequence", h("Reescríbelo en dos oraciones, con «Therefore» al principio de la segunda.", "Rewrite it as two sentences, with 'Therefore' opening the second."), "The course is in English, so I can join it.", "The course is in English. Therefore, I can join it", {
    diagnoses: [{ includes: "english, therefore", why: h("¿Una coma sola puede unir dos oraciones con «therefore»?", "Can a comma alone join two clauses with 'therefore'?") }],
  }),
  make.cloze("en:reference", "Many students study abroad. ___ experience changes how they see their own country.", ["this", "such an"]),
  make.translate("en:addition", "Además, el programa es gratuito.", [
    "Moreover, the programme is free", "Moreover, the program is free", "Furthermore, the programme is free", "Furthermore, the program is free",
    "In addition, the programme is free", "In addition, the program is free", "What is more, the programme is free", "What is more, the program is free",
  ]),
  make.spot("en:contrast-however", ["The", "fees", "are", "low.", "Moreover,", "the", "course", "is", "very", "long."], 4, "However,", {
    prompt: h("El conector no encaja con la relación entre las dos ideas. Encuéntralo y corrígelo.", "The connector does not fit how the two ideas relate. Find it and correct it."),
  }),
]);
