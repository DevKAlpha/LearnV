import { h, stageExercises } from "../build";

export default stageExercises({
  language: "en", skill: "pronunciation", stageId: "en-pronunciation-03", level: 1,
  concepts: {
    "en:b-v": {
      q: h("¿Los labios se cerraron del todo o los dientes de arriba tocaron el labio de abajo?", "Did the lips close completely, or did the top teeth touch the bottom lip?"),
      x: h("/b/ cierra los labios (berry, ban, best, boat); /v/ apoya los dientes de arriba en el labio inferior y vibra (very, van, vest, vote). En inglés cambian el significado.", "/b/ closes both lips (berry, ban, best, boat); /v/ rests the top teeth on the bottom lip and buzzes (very, van, vest, vote). In English they change the meaning."),
    },
    "en:sentence-stress": {
      q: h("¿Qué palabras conservarías si mandaras la frase como un telegrama?", "Which words would you keep if you sent the sentence as a telegram?"),
      x: h("Se acentúan las palabras de contenido: nombres, verbos principales, adjetivos y adverbios. Artículos, pronombres y preposiciones se dicen más rápido y flojo.", "Content words are stressed: nouns, main verbs, adjectives and adverbs. Articles, pronouns and prepositions are said faster and more softly."),
    },
    "en:contrastive-stress": {
      q: h("¿Qué dos ideas se oponen en la frase?", "Which two ideas are set against each other in the sentence?"),
      x: h("En un contraste se acentúan las dos ideas opuestas: «I chose BUSINESS, not MEDICINE». Así el oyente sabe qué estás comparando.", "In a contrast, both opposing ideas are stressed: 'I chose BUSINESS, not MEDICINE'. That tells the listener what you are comparing."),
    },
    "en:noun-verb-stress": {
      q: h("¿La palabra funciona como nombre o como verbo en esta frase?", "Does the word work as a noun or as a verb in this sentence?"),
      x: h("Muchos pares de dos sílabas cambian de acento: nombre en la primera (REcord, PREsent), verbo en la segunda (reCORD, preSENT).", "Many two-syllable pairs move their stress: nouns on the first syllable (REcord, PREsent), verbs on the second (reCORD, preSENT)."),
    },
  },
}, (make) => [
  make.pair("en:b-v", ["berry", "very"], 1),
  make.pair("en:b-v", ["ban", "van"], 0),
  make.pair("en:b-v", ["best", "vest"], 0),
  make.pair("en:b-v", ["boat", "vote"], 1),
  make.choice("en:contrastive-stress", h("En «I chose Business, not Medicine», ¿qué palabras llevan el acento de contraste?", "In 'I chose Business, not Medicine', which words carry contrastive stress?"), [
    ["Business and Medicine", h("Son las dos ideas que se oponen.", "They are the two ideas set against each other.")],
    ["I and chose", h("No se contrastan: son el sujeto y el verbo.", "They are not contrasted: they are the subject and verb.")],
    ["not and chose", h("«Not» marca el contraste, pero el acento cae en lo que se compara.", "'Not' signals the contrast, but the stress falls on what is compared.")],
  ], 0),
  make.choice("en:sentence-stress", h("En «The project helped me develop research skills», ¿qué palabras se acentúan?", "In 'The project helped me develop research skills', which words are stressed?"), [
    ["project, helped, develop, research, skills", h("Son todas las palabras de contenido.", "They are all the content words.")],
    ["the, me", h("Son gramaticales: se reducen.", "They are grammar words: they are reduced.")],
    ["helped, me", h("«Me» es un pronombre: suena débil.", "'Me' is a pronoun: it sounds weak.")],
  ], 0),
  make.listen("en:noun-verb-stress", "I want to record my answer.", h("Aquí, ¿«record» es nombre o verbo, y dónde lleva el acento?", "Here, is 'record' a noun or a verb, and where is the stress?"), [
    ["A verb: reCORD", h("Va tras «to»: es verbo, acento en la segunda.", "It follows 'to': a verb, stressed on the second syllable.")],
    ["A noun: REcord", h("Como nombre iría con «the» o «my».", "As a noun it would follow 'the' or 'my'.")],
    ["It has no stress", h("Toda palabra de dos sílabas tiene una acentuada.", "Every two-syllable word has one stressed syllable.")],
  ], 0),
  make.listen("en:noun-verb-stress", "Here is the record of my results.", h("Aquí, ¿«record» es nombre o verbo, y dónde lleva el acento?", "Here, is 'record' a noun or a verb, and where is the stress?"), [
    ["A noun: REcord", h("Va tras «the»: es nombre, acento en la primera.", "It follows 'the': a noun, stressed on the first syllable.")],
    ["A verb: reCORD", h("No hay sujeto que «grabe» nada aquí.", "Nobody is recording anything here.")],
    ["An adjective", h("No describe a ningún nombre.", "It does not describe any noun.")],
  ], 0),
  make.dictation("en:b-v", "I have a very busy schedule.", ["I have a very busy schedule", "i have a very busy schedule"]),
  make.dictation("en:sentence-stress", "I chose this course because it connects theory and practice.", ["I chose this course because it connects theory and practice", "i chose this course because it connects theory and practice"]),
  make.shadow("en:contrastive-stress", "I want to analyse markets, not simply describe them."),
  make.shadow("en:sentence-stress", "The project helped me develop stronger research skills."),
]);
