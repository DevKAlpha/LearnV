import { h, stageExercises } from "../build";

const committee = "The committee rejected the first proposal because it lacked cost estimates. This prompted the team to submit a revised budget.";
const cafe = "Students who join the language café practise every week. They also make friends faster, which helps them settle in.";

export default stageExercises({
  language: "en", skill: "reading", stageId: "en-reading-05", level: 1,
  concepts: {
    "en:reference-this": {
      q: h("¿Qué idea completa de la frase anterior resume esa palabra?", "Which whole idea of the previous sentence does that word sum up?"),
      x: h("«This» al principio de una frase suele resumir toda la idea anterior (aquí, el rechazo), no solo el último nombre que aparece.", "'This' at the start of a sentence usually sums up the whole previous idea (here, the rejection), not just the last noun."),
    },
    "en:pronoun-reference": {
      q: h("¿El pronombre es singular o plural, y qué nombre anterior concuerda con él?", "Is the pronoun singular or plural, and what earlier noun agrees with it?"),
      x: h("Busca hacia atrás el nombre que concuerda en número: it → singular; they, them, their → plural. En inglés el posesivo concuerda con quien posee: Mina → her.", "Look back for the noun that agrees in number: it → singular; they, them, their → plural. In English the possessive agrees with the owner: Mina → her."),
    },
    "en:relative-which": {
      q: h("¿La palabra une un comentario sobre una cosa o una idea con la frase anterior?", "Does the word join a comment about a thing or an idea to the previous sentence?"),
      x: h("«Which» introduce información sobre una cosa o sobre toda la idea anterior, tras una coma. Para personas se usa «who»; «what» no sirve como relativo.", "'Which' adds information about a thing or the whole previous idea, after a comma. People take 'who'; 'what' does not work as a relative here."),
    },
  },
}, (make) => [
  make.choice("en:reference-this", h("¿A qué se refiere «This»?", "What does 'This' refer to?"), [
    ["The committee's rejection of the first proposal", h("Resume toda la frase anterior: el rechazo.", "It sums up the whole previous sentence: the rejection.")],
    ["The cost estimates", h("Es el último nombre, pero no lo que provocó el cambio.", "It is the last noun, but not what caused the change.")],
    ["The revised budget", h("El presupuesto es la consecuencia, no el referente.", "The budget is the result, not the referent.")],
  ], 0, { passage: committee }),
  make.choice("en:pronoun-reference", h("¿A qué se refiere «it» en la primera frase?", "What does 'it' refer to in the first sentence?"), [
    ["The first proposal", h("Lo que no tenía cifras era la propuesta.", "The proposal is what lacked the figures.")],
    ["The committee", h("El comité rechazó; no le faltaba nada.", "The committee rejected; it lacked nothing.")],
    ["The revised budget", h("Aparece después, en otra frase.", "It comes later, in another sentence.")],
  ], 0, { passage: committee }),
  make.choice("en:pronoun-reference", h("¿A quién se refiere «They»?", "Who does 'They' refer to?"), [
    ["The students who join the café", h("Plural y sujeto de la frase anterior.", "Plural, and the subject of the previous sentence.")],
    ["Their new friends", h("Los amigos aparecen después de «They».", "The friends come after 'They'.")],
    ["The weeks", h("Las semanas no hacen amigos.", "Weeks do not make friends.")],
  ], 0, { passage: cafe }),
  make.choice("en:relative-which", h("¿A qué se refiere «which»?", "What does 'which' refer to?"), [
    ["Making friends faster", h("Lo que ayuda a adaptarse es hacer amigos.", "What helps them settle in is making friends.")],
    ["The language café", h("El café no aparece en esa frase.", "The café is not in that sentence.")],
    ["Every week", h("No es una idea que ayude a adaptarse.", "It is not an idea that helps them settle in.")],
  ], 0, { passage: cafe }),
  make.choice("en:pronoun-reference", h("¿A qué se refiere «them»?", "What does 'them' refer to?"), [
    ["The two companies", h("Plural: las dos empresas que respondieron.", "Plural: the two companies that replied.")],
    ["Mina's CVs", h("Mina envió un solo CV.", "Mina sent one CV.")],
    ["The interviews", h("Solo hubo una entrevista ofrecida.", "Only one interview was offered.")],
  ], 0, { passage: "Mina sent her CV to two companies. Both replied, but only one of them offered an interview." }),
  make.cloze("en:relative-which", "The proposal, ___ lacked cost estimates, was rejected.", "which", {
    diagnoses: [{ when: ["what"], why: h("¿«What» puede referirse a un nombre que ya ha aparecido?", "Can 'what' refer back to a noun already mentioned?") }, { when: ["who"], why: h("¿La propuesta es una persona?", "Is the proposal a person?") }],
  }),
  make.cloze("en:pronoun-reference", "The students finished ___ essays early.", "their", {
    diagnoses: [{ when: ["his", "her"], why: h("¿Cuántos estudiantes son los dueños de los ensayos?", "How many students own the essays?") }, { when: ["there"], why: h("¿Es un lugar o un posesivo?", "Is it a place or a possessive?") }],
  }),
  make.transform("en:relative-which", h("Une las dos frases con «which».", "Join the two sentences with 'which'."), "They make friends faster. This helps them settle in.", "They make friends faster, which helps them settle in"),
  make.order("en:reference-this", ["This", "prompted", "a", "revised", "budget"]),
  make.translate("en:pronoun-reference", "Mina envió su CV y la empresa lo leyó.", ["Mina sent her CV and the company read it", "Mina sent her CV, and the company read it"], {
    diagnoses: [{ includes: "his cv", why: h("¿De quién es el CV: de un hombre o de Mina?", "Whose CV is it: a man's or Mina's?") }],
  }),
  make.spot("en:pronoun-reference", ["Mina", "sent", "his", "CV", "to", "two", "companies."], 2, "her"),
  make.match("en:relative-which", h("Une cada palabra con su sentido.", "Match each word with its meaning."), [["this", "esto, esta idea"], ["they", "ellos, ellas"], ["which", "lo cual, que"]]),
]);
