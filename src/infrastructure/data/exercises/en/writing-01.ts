import { h, stageExercises } from "../build";

export default stageExercises({
  language: "en", skill: "writing", stageId: "en-writing-01", level: 1,
  task: { chunks: ["because", "for example"] },
  concepts: {
    "en:topic-sentence": {
      q: h("¿Qué frase anuncia una sola idea concreta que el resto del párrafo puede apoyar?", "Which sentence states one concrete idea that the rest of the paragraph can support?"),
      x: h("La frase temática da una idea concreta y defendible, y las demás la apoyan. Evita frases vagas («a nice country») o que anuncian sin decir nada.", "The topic sentence gives one concrete, arguable idea, and the others support it. Avoid vague sentences ('a nice country') or ones that announce without saying anything."),
    },
    "en:cause-result": {
      q: h("¿La parte que falta es la causa o el resultado de la otra?", "Is the missing part the cause or the result of the other one?"),
      x: h("«Because», «as» y «since» introducen la causa; «so» introduce el resultado. Cambiar uno por otro invierte la lógica de la frase.", "'Because', 'as' and 'since' introduce the cause; 'so' introduces the result. Swapping them reverses the logic of the sentence."),
    },
    "en:for-example": {
      q: h("¿La frase siguiente da un caso concreto de la idea anterior?", "Does the next sentence give a concrete case of the idea before it?"),
      x: h("«For example» y «for instance» introducen un ejemplo concreto: van al principio de la frase y llevan coma detrás.", "'For example' and 'for instance' introduce a concrete example: they open the sentence and take a comma after them."),
    },
    "en:subject": {
      q: h("En inglés el sujeto nunca se omite: ¿cuál es el sujeto de este verbo?", "English never drops the subject: what is the subject of this verb?"),
      c: h("¿Qué palabra hace de sujeto cuando el sujeto real va detrás del verbo?", "Which word acts as the subject when the real subject comes after the verb?"),
      x: h("En inglés el verbo siempre necesita sujeto: «It is important to…», «It is difficult to…». Para «hay» se usa «there is / there are».", "In English a verb always needs a subject: 'It is important to…', 'It is difficult to…'. For 'hay', use 'there is / there are'."),
    },
  },
}, (make) => [
  make.choice("en:topic-sentence", h("¿Cuál es la mejor frase temática para un párrafo sobre una razón para estudiar en Corea?", "Which is the best topic sentence for a paragraph on one reason to study in Korea?"), [
    ["Studying in Korea would let me learn how Korean firms enter European markets.", h("Una idea concreta que se puede apoyar con ejemplos.", "One concrete idea that examples can support.")],
    ["Korea is a very nice country with many things.", h("Vaga: «many things» no dice nada defendible.", "Vague: 'many things' says nothing arguable.")],
    ["In this paragraph I will talk about many reasons.", h("Anuncia sin decir y promete varias razones, no una.", "It announces without saying anything and promises several reasons, not one.")],
  ], 0),
  make.choice("en:topic-sentence", h("¿Qué frase NO apoya la idea «Korean firms are a useful case study for trade»?", "Which sentence does NOT support 'Korean firms are a useful case study for trade'?"), [
    ["My favourite Korean food is bibimbap.", h("Correcto: habla de comida, no de comercio.", "Right: it is about food, not trade.")],
    ["Several Korean firms export to Spain.", h("Apoya la idea con un hecho comercial.", "It supports the idea with a trade fact.")],
    ["Their supply chains connect Asia and Europe.", h("Apoya la idea: explica su interés comercial.", "It supports the idea: it explains their trade interest.")],
  ], 0),
  make.cloze("en:cause-result", "I want to study in Korea ___ its companies export to Europe.", ["because", "as", "since"], {
    diagnoses: [{ when: ["so"], why: h("¿Exportar a Europa es la causa de tu deseo o su resultado?", "Is exporting to Europe the cause of your wish or its result?") }],
  }),
  make.cloze("en:cause-result", "Korean firms export to Europe, ___ they are a useful case study.", "so", {
    diagnoses: [{ when: ["because"], why: h("¿Ser un buen caso de estudio es la causa o la consecuencia de exportar?", "Is being a good case study the cause or the consequence of exporting?") }],
  }),
  make.transform("en:cause-result", h("Une las dos frases con «because».", "Join the two sentences with 'because'."), "I chose this major. I enjoyed my economics project.", ["I chose this major because I enjoyed my economics project", "I chose this major because I had enjoyed my economics project"]),
  make.spot("en:subject", ["Is", "important", "to", "study", "abroad."], 0, "It is"),
  make.spot("en:subject", ["In", "Korea", "are", "many", "technology", "companies."], 2, "there are"),
  make.cloze("en:for-example", "Many firms adapt their products. ___ example, some change their packaging for Spain.", "for"),
  make.order("en:topic-sentence", ["Korean", "firms", "are", "a", "useful", "case", "study"]),
  make.translate("en:cause-result", "Estudio coreano porque quiero trabajar en Seúl.", ["I study Korean because I want to work in Seoul", "I am studying Korean because I want to work in Seoul", "I'm studying Korean because I want to work in Seoul"]),
  make.transform("en:for-example", h("Reescribe la frase con «For instance» en lugar de «For example».", "Rewrite the sentence with 'For instance' instead of 'For example'."), "For example, some firms open offices in Madrid.", "For instance, some firms open offices in Madrid"),
  make.translate("en:subject", "Es difícil aprender un idioma nuevo.", ["It is difficult to learn a new language", "It's difficult to learn a new language", "It is hard to learn a new language", "It's hard to learn a new language", "Learning a new language is difficult", "Learning a new language is hard"], {
    diagnoses: [{ includes: "is difficult to learn", why: h("¿Qué sujeto lleva «is» al principio de la frase?", "What is the subject of 'is' at the start of the sentence?") }],
  }),
]);
