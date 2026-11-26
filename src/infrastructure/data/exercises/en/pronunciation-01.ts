import { h, stageExercises } from "../build";

const stress = (es: string, en: string) => h(es, en);

export default stageExercises({
  language: "en", skill: "pronunciation", stageId: "en-pronunciation-01", level: 1,
  concepts: {
    "en:ih-ee": {
      q: h("¿La vocal que oíste es corta y relajada, o larga y con los labios estirados?", "Was the vowel short and relaxed, or long with spread lips?"),
      x: h("/ɪ/ (ship, live, sit, fill) es corta y relajada; /iː/ (sheep, leave, seat, feel) es larga y tensa, como una «i» alargada. El español no distingue las dos.", "/ɪ/ (ship, live, sit, fill) is short and relaxed; /iː/ (sheep, leave, seat, feel) is long and tense. Spanish has only one 'i', so the contrast is hard at first."),
    },
    "en:word-stress": {
      q: h("¿En qué sílaba sube el tono y se alarga la vocal?", "On which syllable does the pitch rise and the vowel get longer?"),
      x: h("Las palabras en -ics y -ion llevan el acento justo antes del sufijo: eco-NO-mics, inter-NA-tional. «Experience» lo lleva en la segunda: ex-PE-rience.", "Words ending in -ics and -ion stress the syllable just before the suffix: eco-NO-mics, inter-NA-tional. 'Experience' stresses the second: ex-PE-rience."),
    },
    "en:key-words": {
      q: h("¿Qué palabras llevan el significado y cuáles solo unen la frase?", "Which words carry the meaning, and which only hold the sentence together?"),
      x: h("En inglés se acentúan las palabras de contenido (nombres, verbos principales, adjetivos) y se reducen las gramaticales (to, in, a). Así se entiende lo esencial.", "English stresses content words (nouns, main verbs, adjectives) and reduces grammar words (to, in, a). That is how listeners catch what matters."),
    },
  },
}, (make) => [
  make.pair("en:ih-ee", ["ship", "sheep"], 1),
  make.pair("en:ih-ee", ["live", "leave"], 0),
  make.pair("en:ih-ee", ["sit", "seat"], 1),
  make.pair("en:ih-ee", ["fill", "feel"], 0),
  make.listen("en:word-stress", "economics", h("¿Qué sílaba lleva el acento?", "Which syllable is stressed?"), [
    ["e-co-NO-mics", stress("Acento antes de -ics.", "Stress just before -ics.")],
    ["E-co-no-mics", stress("La primera sílaba es débil.", "The first syllable is weak.")],
    ["e-CO-no-mics", stress("Así suena «economy», no «economics».", "That is 'economy', not 'economics'.")],
  ], 0),
  make.listen("en:word-stress", "international", h("¿Qué sílaba lleva el acento?", "Which syllable is stressed?"), [
    ["in-ter-NA-tion-al", stress("Acento antes de -tion.", "Stress just before -tion.")],
    ["IN-ter-na-tion-al", stress("Hay un acento secundario en «in», pero el principal va después.", "'In' has secondary stress, but the main stress comes later.")],
    ["in-ter-na-TION-al", stress("«-tion» nunca lleva el acento.", "'-tion' is never stressed.")],
  ], 0),
  make.listen("en:word-stress", "experience", h("¿Qué sílaba lleva el acento?", "Which syllable is stressed?"), [
    ["ex-PE-ri-ence", stress("El acento va en la segunda sílaba.", "The stress is on the second syllable.")],
    ["EX-pe-ri-ence", stress("«Ex» suena débil, casi «ix».", "'Ex' is weak, almost 'ix'.")],
    ["ex-pe-ri-ENCE", stress("El final es débil.", "The ending is weak.")],
  ], 0),
  make.listen("en:key-words", "I want to study International Business in Seoul.", h("¿Qué palabras suenan más fuertes?", "Which words sound strongest?"), [
    ["study, Business, Seoul", stress("Son las palabras de contenido.", "They are the content words.")],
    ["I, to, in", stress("Son palabras gramaticales: se reducen.", "They are grammar words: they are reduced.")],
    ["want, to, in", stress("«To» e «in» son gramaticales y suenan débiles.", "'To' and 'in' are grammar words and sound weak.")],
  ], 0),
  make.dictation("en:key-words", "My intended major is economics.", ["My intended major is economics", "my intended major is economics"]),
  make.dictation("en:ih-ee", "We need to leave at six.", ["We need to leave at six", "We need to leave at 6"]),
  make.shadow("en:key-words", "I am preparing to study International Business."),
  make.shadow("en:word-stress", "My experience in a school market project shaped my goal."),
]);
