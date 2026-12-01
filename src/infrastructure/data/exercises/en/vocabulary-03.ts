import { h, stageExercises } from "../build";

export default stageExercises({
  language: "en", skill: "vocabulary", stageId: "en-vocabulary-03", level: 1,
  concepts: {
    "en:noun-suffix": {
      q: h("¿El hueco necesita un nombre? ¿Qué sufijo forma el nombre de ese verbo?", "Does the gap need a noun? Which suffix makes the noun from that verb?"),
      x: h("Sufijos de nombre: -tion / -sion (description, decision), -ment (development, equipment), -ence (difference). Ojo con la ortografía: describe → description.", "Noun suffixes: -tion / -sion (description, decision), -ment (development, equipment), -ence (difference). Watch the spelling: describe → description."),
    },
    "en:adjective-suffix": {
      q: h("¿El hueco describe a un nombre? ¿Qué sufijo forma el adjetivo?", "Does the gap describe a noun? Which suffix makes the adjective?"),
      x: h("Sufijos de adjetivo: -ful (useful, con una sola l), -ive (creative), -able (reliable).", "Adjective suffixes: -ful (useful, with one l), -ive (creative), -able (reliable)."),
    },
    "en:adverb-ly": {
      q: h("¿La palabra describe un nombre o la manera de hacer una acción?", "Does the word describe a noun, or the way an action is done?"),
      x: h("Para decir cómo se hace algo se usa el adverbio: adjetivo + -ly (clear → clearly, quick → quickly). Tras «speak» o «answer» no va el adjetivo.", "To say how something is done, use the adverb: adjective + -ly (clear → clearly, quick → quickly). After 'speak' or 'answer', not the adjective."),
    },
  },
}, (make) => [
  make.cloze("en:noun-suffix", "The committee asked for a clear ___ of the project. (describe)", "description", {
    diagnoses: [{ when: ["describtion", "describe"], why: h("¿Qué le pasa a «describe» al añadir el sufijo de nombre?", "What happens to 'describe' when you add the noun suffix?") }],
  }),
  make.cloze("en:noun-suffix", "We need to make a quick ___. (decide)", "decision", {
    diagnoses: [{ when: ["decition"], why: h("¿Con qué letras termina el nombre de «decide»?", "How does the noun of 'decide' end?") }],
  }),
  make.cloze("en:noun-suffix", "Her ___ to the team was important. (contribute)", "contribution"),
  make.cloze("en:noun-suffix", "There is a big ___ between the two offers. (differ)", "difference", {
    diagnoses: [{ when: ["diference", "differance"], why: h("¿Cuántas f tiene, y es -ence o -ance?", "How many f's does it have, and is it -ence or -ance?") }],
  }),
  make.cloze("en:adjective-suffix", "The workshop was very ___. (use)", "useful", {
    diagnoses: [{ when: ["usefull"], why: h("¿El sufijo -ful lleva una l o dos?", "Does the suffix -ful have one l or two?") }],
  }),
  make.cloze("en:adjective-suffix", "She is a very ___ student. (create)", "creative"),
  make.cloze("en:adverb-ly", "Please answer ___. (clear)", "clearly", {
    diagnoses: [{ when: ["clear"], why: h("¿Describes un nombre o cómo se responde?", "Are you describing a noun, or how to answer?") }],
  }),
  make.choice("en:noun-suffix", h("¿Qué palabra es un nombre?", "Which word is a noun?"), [
    ["improvement", h("-ment forma nombres.", "-ment makes nouns.")],
    ["improve", h("Es el verbo.", "It is the verb.")],
    ["improved", h("Es el pasado o un adjetivo.", "It is the past form or an adjective.")],
  ], 0),
  make.match("en:noun-suffix", h("Une cada verbo con su nombre.", "Match each verb with its noun."), [["decide", "decision"], ["develop", "development"], ["differ", "difference"]]),
  make.spot("en:adverb-ly", ["She", "spoke", "very", "clear", "in", "the", "interview."], 3, "clearly"),
  make.transform("en:noun-suffix", h("Usa el nombre: empieza por «They made a quick…».", "Use the noun: start with 'They made a quick…'."), "They decided quickly.", "They made a quick decision"),
  make.translate("en:adjective-suffix", "Su explicación fue muy útil.", ["Her explanation was very useful", "His explanation was very useful", "Their explanation was very useful", "Your explanation was very useful"]),
]);
