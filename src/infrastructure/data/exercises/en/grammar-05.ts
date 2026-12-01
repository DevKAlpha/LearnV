import { h, stageExercises } from "../build";

export default stageExercises({
  language: "en", skill: "grammar", stageId: "en-grammar-05", level: 2,
  task: { chunks: ["than"] },
  concepts: {
    "en:comparative-form": {
      q: h("¿El adjetivo es corto o largo? ¿Cambia la ortografía al añadir -er?", "Is the adjective short or long? Does the spelling change when you add -er?"),
      x: h("Cortos: -er (clearer; bigger, con la consonante doblada; easy → easier). Largos: more + adjetivo. Superlativo: the most / -est. Nunca «more» + -er.", "Short: -er (clearer; bigger, with a doubled consonant; easy → easier). Long: more + adjective. Superlative: the most / -est. Never 'more' + -er."),
    },
    "en:modifiers": {
      q: h("¿Qué palabra puede ir delante de un comparativo para decir cuánta diferencia hay?", "Which word can go before a comparative to show how big the difference is?"),
      x: h("Delante de un comparativo: slightly o a bit (poca diferencia); much, far o a lot (mucha). «Very» no va con comparativos: «very cheaper» es incorrecto.", "Before a comparative: slightly or a bit (small difference); much, far or a lot (big). 'Very' does not go with comparatives: 'very cheaper' is wrong."),
    },
    "en:as-as": {
      q: h("¿Las dos cosas son iguales o una supera a la otra?", "Are the two things equal, or is one ahead of the other?"),
      x: h("Igualdad: as + adjetivo + as (as fast as). Negativa: not as … as. «Than» solo va con comparativos (-er / more).", "Equality: as + adjective + as (as fast as). Negative: not as … as. 'Than' only goes with comparatives (-er / more)."),
    },
  },
}, (make) => [
  make.cloze("en:comparative-form", "This year's instructions are slightly ___ (clear) than last year's.", "clearer", {
    diagnoses: [{ when: ["more clear"], why: h("¿«Clear» es un adjetivo corto?", "Is 'clear' a short adjective?") }],
  }),
  make.cloze("en:modifiers", "The new form is ___ more complicated than the old one.", ["much", "far", "a lot"], {
    prompt: h("Completa con un modificador que indique mucha diferencia.", "Fill in a modifier that shows a big difference."),
    diagnoses: [{ when: ["very"], why: h("¿«Very» puede ir delante de un comparativo?", "Can 'very' go before a comparative?") }],
  }),
  make.cloze("en:comparative-form", "Seoul is ___ (big) than Valencia.", "bigger", {
    diagnoses: [{ when: ["biger", "more big"], why: h("¿Qué pasa con la consonante final tras una vocal corta?", "What happens to the final consonant after a short vowel?") }],
  }),
  make.cloze("en:as-as", "The online course is as useful ___ the in-person one.", "as", {
    diagnoses: [{ when: ["than"], why: h("¿Es una igualdad o una diferencia?", "Is it equality or a difference?") }],
  }),
  make.choice("en:modifiers", h("¿Qué frase es correcta?", "Which sentence is correct?"), [
    ["It is much cheaper than I expected.", h("«Much» refuerza un comparativo.", "'Much' strengthens a comparative.")],
    ["It is very cheaper than I expected.", h("«Very» no va con comparativos.", "'Very' does not go with comparatives.")],
    ["It is more cheaper than I expected.", h("Doble comparativo: «more» y -er.", "Double comparative: 'more' and -er.")],
  ], 0),
  make.choice("en:as-as", h("¿Qué frase dice que son iguales?", "Which sentence says they are equal?"), [
    ["Bus 12 is as fast as bus 30.", h("«As … as»: igualdad.", "'As … as': equality.")],
    ["Bus 12 is faster than bus 30.", h("Uno es más rápido.", "One is faster.")],
    ["Bus 12 is not as fast as bus 30.", h("Uno es más lento.", "One is slower.")],
  ], 0),
  make.transform("en:as-as", h("Reescríbelo con «not as … as».", "Rewrite it with 'not as … as'."), "The bus is slower than the train.", ["The bus is not as fast as the train", "The bus isn't as fast as the train"]),
  make.spot("en:comparative-form", ["This", "task", "is", "easyer", "than", "the", "last", "one."], 3, "easier"),
  make.spot("en:comparative-form", ["This", "is", "the", "more", "useful", "course", "of", "all."], 3, "most"),
  make.order("en:modifiers", ["The", "new", "version", "is", "slightly", "clearer"]),
  make.translate("en:modifiers", "Este curso es mucho más caro que el otro.", [
    "This course is much more expensive than the other one", "This course is much more expensive than the other",
    "This course is far more expensive than the other one", "This course is a lot more expensive than the other one",
  ]),
  make.match("en:as-as", h("Une cada expresión con su sentido.", "Match each expression with its meaning."), [["slightly", "un poco"], ["much", "mucho"], ["as … as", "tan … como"]]),
]);
