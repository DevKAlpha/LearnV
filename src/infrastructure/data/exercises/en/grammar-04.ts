import { h, stageExercises } from "../build";

export default stageExercises({
  language: "en", skill: "grammar", stageId: "en-grammar-04", level: 1,
  concepts: {
    "en:uncountable": {
      q: h("En inglés, ¿esa palabra se puede contar (one, two…) o es incontable?", "In English, can that word be counted (one, two…), or is it uncountable?"),
      x: h("Information, advice, research, equipment y homework son incontables en inglés: sin «a/an» y sin plural, aunque en español se cuenten.", "Information, advice, research, equipment and homework are uncountable in English: no 'a/an' and no plural, even if Spanish counts them."),
    },
    "en:quantifiers": {
      q: h("¿El nombre es contable o incontable, y la frase es pregunta o afirmación?", "Is the noun countable or uncountable, and is the sentence a question or a statement?"),
      x: h("Many y a few + contables en plural; much y a little + incontables. «Some» sirve para los dos en afirmativas.", "Many and a few + plural countables; much and a little + uncountables. 'Some' works for both in statements."),
    },
    "en:piece-of": {
      q: h("¿Cómo se cuenta una unidad de algo incontable?", "How do you count one unit of something uncountable?"),
      x: h("Para una unidad de un incontable: a piece of advice, a piece of information, an item of equipment. Nunca «an advice» ni «advices».", "For one unit of an uncountable: a piece of advice, a piece of information, an item of equipment. Never 'an advice' or 'advices'."),
    },
  },
}, (make) => [
  make.cloze("en:uncountable", "The adviser gave me ___ useful information about the interview.", "some", {
    diagnoses: [{ when: ["an", "a"], why: h("¿«Information» se puede contar en inglés?", "Can 'information' be counted in English?") }],
  }),
  make.cloze("en:quantifiers", "How ___ advice did they give you?", "much", {
    diagnoses: [{ when: ["many"], why: h("¿«Advice» es contable o incontable?", "Is 'advice' countable or uncountable?") }],
  }),
  make.cloze("en:quantifiers", "How ___ applications did you send?", "many", {
    diagnoses: [{ when: ["much"], why: h("¿«Applications» es un plural contable?", "Is 'applications' a countable plural?") }],
  }),
  make.cloze("en:quantifiers", "I have ___ questions about the form.", ["a few", "some", "several"], {
    diagnoses: [{ when: ["a little", "much"], why: h("¿«Questions» es contable o incontable?", "Is 'questions' countable or uncountable?") }],
  }),
  make.choice("en:piece-of", h("¿Qué frase es correcta?", "Which sentence is correct?"), [
    ["She gave me a piece of advice.", h("Una unidad de un incontable: «a piece of».", "One unit of an uncountable: 'a piece of'.")],
    ["She gave me an advice.", h("«Advice» es incontable: sin «an».", "'Advice' is uncountable: no 'an'.")],
    ["She gave me advices.", h("Los incontables no tienen plural.", "Uncountables have no plural.")],
  ], 0),
  make.choice("en:uncountable", h("¿Qué frase es correcta?", "Which sentence is correct?"), [
    ["The lab has new equipment.", h("«Equipment» es incontable.", "'Equipment' is uncountable.")],
    ["The lab has new equipments.", h("No tiene plural.", "It has no plural.")],
    ["The lab has a new equipment.", h("No admite «a».", "It does not take 'a'.")],
  ], 0),
  make.transform("en:uncountable", h("Corrige la frase.", "Correct the sentence."), "I need an information about visas.", ["I need some information about visas", "I need information about visas"]),
  make.spot("en:uncountable", ["We", "did", "a", "lot", "of", "researches."], 5, "research"),
  make.spot("en:quantifiers", ["How", "much", "books", "do", "you", "need?"], 1, "many"),
  make.order("en:uncountable", ["Could", "you", "give", "me", "some", "advice"]),
  make.translate("en:piece-of", "Necesito un consejo.", ["I need some advice", "I need a piece of advice", "I need advice"], {
    diagnoses: [{ includes: "an advice", why: h("¿«Advice» admite «an»?", "Does 'advice' take 'an'?") }],
  }),
  make.match("en:uncountable", h("Une cada palabra con su tipo.", "Match each word with its type."), [["information", "incontable"], ["application", "contable"], ["a piece of", "una unidad de"]]),
]);
