import { h, stageExercises } from "../build";

export default stageExercises({
  language: "en", skill: "grammar", stageId: "en-grammar-03", level: 1,
  concepts: {
    "en:a-an": {
      q: h("¿Es uno cualquiera? ¿La palabra siguiente empieza por sonido de vocal o de consonante?", "Is it any one? Does the next word begin with a vowel sound or a consonant sound?"),
      x: h("«A/an» = uno cualquiera, también con profesiones (she is an engineer). Decide el sonido, no la letra: a university /j/, an hour (h muda), an engineer.", "'A/an' = any one, also with jobs (she is an engineer). The sound decides, not the letter: a university /j/, an hour (silent h), an engineer."),
    },
    "en:the-specific": {
      q: h("¿Es algo concreto que ya se conoce, o algo único?", "Is it something specific that is already known, or unique?"),
      x: h("«The» señala algo concreto o único: the University of Valencia, the best student, the class you are in.", "'The' points to something specific or unique: the University of Valencia, the best student, the class you are in."),
    },
    "en:zero-article": {
      q: h("¿Hablas de algo en general o de un grupo concreto?", "Are you talking about things in general or about a specific group?"),
      x: h("Sin artículo para generalizar con plurales e incontables: «Students need sleep». El español usa «los/las» en esos casos; el inglés, no.", "No article to generalise with plurals and uncountables: 'Students need sleep'. Spanish uses 'los/las' there; English does not."),
    },
  },
}, (make) => [
  make.cloze("en:a-an", "She hopes to attend ___ university in Seoul that offers a health-informatics programme.", "a", {
    diagnoses: [{ when: ["an"], why: h("¿«University» empieza por sonido de vocal o por /j/?", "Does 'university' begin with a vowel sound or with /j/?") }],
  }),
  make.cloze("en:a-an", "He wants to be ___ engineer.", "an", {
    diagnoses: [{ when: ["a"], why: h("¿«Engineer» empieza por sonido de vocal?", "Does 'engineer' begin with a vowel sound?") }],
  }),
  make.cloze("en:the-specific", "___ University of Valencia is near the sea.", "the"),
  make.choice("en:zero-article", h("¿Qué frase habla de los estudiantes en general?", "Which sentence is about students in general?"), [
    ["Students need sleep.", h("Plural sin artículo: en general.", "Plural with no article: in general.")],
    ["The students need sleep.", h("«The» señala un grupo concreto.", "'The' points to a specific group.")],
    ["A students need sleep.", h("«A» no va con plurales.", "'A' does not go with plurals.")],
  ], 0),
  make.choice("en:a-an", h("¿Qué combinación es correcta?", "Which combination is correct?"), [
    ["an hour", h("La h es muda: sonido de vocal.", "The h is silent: a vowel sound.")],
    ["a hour", h("Se pronuncia «our»: necesita «an».", "It sounds like 'our': it needs 'an'.")],
    ["an university", h("«University» empieza por /j/: «a».", "'University' begins with /j/: 'a'.")],
  ], 0),
  make.transform("en:a-an", h("Añade el artículo que falta.", "Add the missing article."), "She is engineer.", "She is an engineer", {
    diagnoses: [{ includes: "a engineer", why: h("¿«Engineer» empieza por sonido de vocal?", "Does 'engineer' begin with a vowel sound?") }],
  }),
  make.spot("en:a-an", ["I", "study", "at", "an", "university", "in", "Seoul."], 3, "a"),
  make.spot("en:the-specific", ["She", "is", "the", "best", "student", "of", "a", "class."], 6, "the"),
  make.order("en:a-an", ["She", "is", "an", "exchange", "student"]),
  make.translate("en:a-an", "Mi hermano es profesor en una universidad.", ["My brother is a teacher at a university", "My brother is a lecturer at a university", "My brother is a professor at a university"], {
    diagnoses: [{ includes: "is teacher", why: h("¿Las profesiones llevan artículo en inglés?", "Do jobs take an article in English?") }],
  }),
  make.choice("en:zero-article", h("¿Qué frase es correcta?", "Which sentence is correct?"), [
    ["Information about visas is online.", h("Incontable y en general: sin artículo.", "Uncountable and general: no article.")],
    ["The information about visas in general is online.", h("Con «in general» no se usa «the».", "'In general' does not take 'the'.")],
    ["An information about visas is online.", h("«Information» es incontable: sin «an».", "'Information' is uncountable: no 'an'.")],
  ], 0),
  make.match("en:the-specific", h("Une cada artículo con su uso.", "Match each article with its use."), [["a", "uno cualquiera (sonido de consonante)"], ["an", "uno cualquiera (sonido de vocal)"], ["the", "uno concreto o conocido"]]),
]);
