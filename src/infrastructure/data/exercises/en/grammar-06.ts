import { h, stageExercises } from "../build";

export default stageExercises({
  language: "en", skill: "grammar", stageId: "en-grammar-06", level: 2,
  task: { chunks: ["should"] },
  concepts: {
    "en:obligation-advice": {
      q: h("¿Es una norma que hay que cumplir o un buen consejo?", "Is it a rule to follow, or good advice?"),
      x: h("Obligación: must, have to (he has to). Consejo: should, ought to. Tras un modal va el verbo base sin «to»: should visit, must verify.", "Obligation: must, have to (he has to). Advice: should, ought to. A modal takes the base verb without 'to': should visit, must verify."),
    },
    "en:prohibition": {
      q: h("¿Está prohibido o simplemente no hace falta?", "Is it forbidden, or simply not needed?"),
      x: h("«Mustn't» = está prohibido. «Don't have to» = no es necesario (puedes, pero no hace falta). En español «no tienes que» sirve para las dos cosas; en inglés, no.", "'Mustn't' = it is forbidden. 'Don't have to' = it is not necessary (you may, but you need not). Spanish 'no tienes que' covers both; English does not."),
    },
    "en:modal-form": {
      q: h("¿Qué forma lleva el verbo después de un modal, y concuerda «have to» con el sujeto?", "Which form does the verb take after a modal, and does 'have to' agree with the subject?"),
      x: h("Después de can, should o must va el verbo base: «should visit», nunca «should visiting» ni «should to». «Have to» sí cambia: he has to, she has to.", "After can, should or must comes the base verb: 'should visit', never 'should visiting' or 'should to'. 'Have to' does change: he has to, she has to."),
    },
  },
}, (make) => [
  make.cloze("en:obligation-advice", "Applicants ___ verify the official deadline; relying on an old blog is unsafe.", ["must", "have to", "need to"], {
    diagnoses: [{ when: ["should"], why: h("¿Es un consejo amable o una obligación fuerte?", "Is it friendly advice or a strong obligation?") }],
  }),
  make.cloze("en:obligation-advice", "You ___ start your essay early; it will help.", ["should", "ought to"], {
    diagnoses: [{ when: ["must"], why: h("¿Es una norma o un buen consejo?", "Is it a rule or good advice?") }],
  }),
  make.cloze("en:prohibition", "You ___ bring a printed copy; the digital one is enough.", ["don't have to", "do not have to", "don't need to", "do not need to", "needn't"], {
    diagnoses: [{ when: ["mustn't", "must not"], why: h("¿Está prohibido traerla o simplemente no hace falta?", "Is bringing it forbidden, or just unnecessary?") }],
  }),
  make.cloze("en:prohibition", "You ___ use your phone during the exam.", ["mustn't", "must not", "can't", "cannot"], {
    diagnoses: [{ when: ["don't have to", "do not have to"], why: h("¿Usarlo es opcional o está prohibido?", "Is using it optional, or forbidden?") }],
  }),
  make.choice("en:obligation-advice", h("¿Qué frase da un consejo?", "Which sentence gives advice?"), [
    ["You should check the website again.", h("«Should»: consejo.", "'Should': advice.")],
    ["You must pay the fee today.", h("«Must»: obligación.", "'Must': obligation.")],
    ["You can't enter after 9:00.", h("«Can't»: prohibición.", "'Can't': prohibition.")],
  ], 0),
  make.choice("en:prohibition", h("¿Qué significa «You don't have to bring your passport»?", "What does 'You don't have to bring your passport' mean?"), [
    ["It is not necessary.", h("Puedes traerlo, pero no hace falta.", "You may bring it, but you need not.")],
    ["It is not allowed.", h("Eso sería «mustn't».", "That would be 'mustn't'.")],
    ["It is required.", h("Es justo lo contrario.", "It is the opposite.")],
  ], 0),
  make.transform("en:obligation-advice", h("Convierte la norma en un consejo con «should».", "Turn the rule into advice with 'should'."), "You must arrive early.", "You should arrive early"),
  make.spot("en:modal-form", ["He", "have", "to", "renew", "his", "visa."], 1, "has"),
  make.spot("en:modal-form", ["You", "should", "visiting", "the", "campus", "first."], 2, "visit"),
  make.order("en:obligation-advice", ["Applicants", "must", "verify", "the", "deadline"]),
  make.translate("en:prohibition", "No hace falta que traigas el portátil.", ["You don't have to bring your laptop", "You do not have to bring your laptop", "You don't need to bring your laptop", "You do not need to bring your laptop", "You needn't bring your laptop"], {
    diagnoses: [{ includes: "mustn't", why: h("¿Está prohibido traerlo o simplemente no hace falta?", "Is bringing it forbidden, or just unnecessary?") }],
  }),
  make.match("en:obligation-advice", h("Une cada modal con lo que expresa.", "Match each modal with what it expresses."), [["must", "obligación"], ["should", "consejo"], ["mustn't", "prohibición"], ["don't have to", "no es necesario"]]),
]);
