import { h, stageExercises } from "../build";

const script = "Daniel was the best designer in his small company. One day, his manager rejected his new logo in front of the whole team. Daniel was so angry that he sent her a rude email immediately, without reading it twice. The next morning he regretted it. His manager did not shout; she simply asked him to explain his idea calmly. In the end, the client chose a version of Daniel's logo. Daniel learned that waiting ten minutes before reacting can protect your work and your relationships.";

export default stageExercises({
  language: "en", skill: "listening", stageId: "en-listening-05", level: 2,
  input: { audio: script, source: h("Una historia con moraleja sobre el autocontrol en el trabajo.", "A story with a moral about self-control at work.") },
  task: {
    prompt: "Sum up the story in one or two sentences: the problem, Daniel's reaction and the lesson.",
    checklist: ["Problem, reaction and lesson are all there", "The lesson is in your own words", "One sentence links cause and result"],
  },
  concepts: {
    "en:story-structure": {
      q: h("¿Qué problema hay, cómo reacciona Daniel y qué aprende?", "What is the problem, how does Daniel react and what does he learn?"),
      x: h("Las historias con moraleja siguen problema → reacción → consecuencia → lección. La lección suele llegar al final, con «learned that…».", "Stories with a moral follow problem → reaction → consequence → lesson. The lesson usually comes at the end, with 'learned that…'."),
    },
    "en:so-that": {
      q: h("¿Qué palabra une «tan enfadado» con lo que hizo por estarlo?", "Which word links 'so angry' with what he did because of it?"),
      x: h("«So + adjetivo + that» expresa una consecuencia: «so angry that he sent a rude email». Con un nombre se usa «such a… that».", "'So + adjective + that' expresses a consequence: 'so angry that he sent a rude email'. With a noun, use 'such a… that'."),
    },
    "en:detail": {
      q: h("¿Qué verbo oíste en la frase que responde a la pregunta?", "Which verb did you hear in the sentence that answers the question?"),
      x: h("Las acciones de cada personaje están en sus verbos: «rejected», «sent», «asked… calmly». Elige la opción que dice lo mismo con otras palabras.", "Each character's actions are in their verbs: 'rejected', 'sent', 'asked… calmly'. Choose the option that says the same in other words."),
    },
    "en:sequence": {
      q: h("¿Qué preposición acompaña a «the end» para cerrar una historia?", "Which preposition goes with 'the end' to close a story?"),
      x: h("«In the end» = finalmente, tras un proceso. «At the end (of)» = en el momento final de algo: «at the end of the meeting».", "'In the end' = finally, after a process. 'At the end (of)' = at the final point of something: 'at the end of the meeting'."),
    },
  },
}, (make) => [
  make.listen("en:story-structure", undefined, h("¿Cuál es la moraleja de la historia?", "What is the lesson of the story?"), [
    ["Waiting before reacting protects your work", h("Es lo que Daniel aprende en la última frase.", "It is what Daniel learns in the last sentence.")],
    ["Managers should never criticise", h("La jefa critica y luego escucha: no es la lección.", "The manager criticises and then listens: that is not the lesson.")],
    ["Good designers do not need feedback", h("Al final el cliente elige una versión revisada.", "In the end the client chooses a revised version.")],
  ], 0),
  make.cloze("en:so-that", "Daniel was so angry ___ he sent her a rude email.", "that", { audio: "Daniel was so angry that he sent her a rude email." }),
  make.listen("en:detail", "His manager rejected his new logo in front of the whole team.", h("¿Cuál fue el problema?", "What was the problem?"), [
    ["His logo was rejected in public", h("«In front of the whole team»: delante de todos.", "'In front of the whole team': in public.")],
    ["He lost his job", h("No lo despiden.", "He is not fired.")],
    ["The client did not pay", h("El cliente aparece al final y elige el logo.", "The client appears at the end and chooses the logo.")],
  ], 0),
  make.dictation("en:detail", "He sent her a rude email immediately.", ["He sent her a rude email immediately", "he sent her a rude e-mail immediately"]),
  make.listen("en:story-structure", "The next morning he regretted it.", h("¿Cómo se sintió Daniel al día siguiente?", "How did Daniel feel the next day?"), [
    ["Sorry about what he did", h("«Regretted it»: se arrepintió.", "'Regretted it': he was sorry.")],
    ["Proud of the email", h("Se arrepiente, no está orgulloso.", "He regrets it; he is not proud.")],
    ["Relieved that he left", h("No se va de la empresa.", "He does not leave the company.")],
  ], 0),
  make.order("en:so-that", ["He", "was", "so", "tired", "that", "he", "slept"]),
  make.cloze("en:sequence", "___ the end, the client chose a version of Daniel's logo.", "in", {
    audio: "In the end, the client chose a version of Daniel's logo.",
    diagnoses: [{ when: ["at"], why: h("¿Hablas de un momento concreto o de «finalmente, después de todo»?", "Is it a precise moment, or 'finally, after everything'?") }],
  }),
  make.listen("en:detail", "She simply asked him to explain his idea calmly.", h("¿Cómo reaccionó la jefa?", "How did the manager respond?"), [
    ["She calmly asked him to explain", h("«Asked him to explain his idea calmly».", "'Asked him to explain his idea calmly'.")],
    ["She shouted at him", h("Se dice expresamente que no gritó.", "It says clearly that she did not shout.")],
    ["She ignored the email", h("Responde pidiendo una explicación.", "She responds by asking for an explanation.")],
  ], 0),
  make.dictation("en:story-structure", "Waiting ten minutes before reacting can protect your work.", ["Waiting ten minutes before reacting can protect your work", "Waiting 10 minutes before reacting can protect your work"]),
  make.order("en:story-structure", ["the rejected logo", "the rude email", "the regret", "the lesson"], { prompt: h("Ordena las partes de la historia.", "Put the parts of the story in order.") }),
  make.cloze("en:so-that", "It was such a good idea ___ the client chose it.", "that", { audio: "It was such a good idea that the client chose it." }),
  make.listen("en:detail", undefined, h("¿Qué palabra describe mejor la primera reacción de Daniel?", "Which word best describes Daniel's first reaction?"), [
    ["Impulsive", h("Escribe al instante y sin releer.", "He writes at once, without reading it twice.")],
    ["Patient", h("Es lo que aprende después, no cómo reacciona.", "That is what he learns later, not how he reacts.")],
    ["Careful", h("No relee el correo antes de enviarlo.", "He does not read the email again before sending it.")],
  ], 0),
]);
