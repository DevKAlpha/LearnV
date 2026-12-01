import { h, stageExercises } from "../build";

const script = "Leila and Omar had very little money, and their anniversary was on Friday. Leila wanted to buy Omar a leather strap for his grandfather's old watch, so she sold her bicycle. Omar wanted to buy Leila a basket for that bicycle, so he sold the watch. On Friday evening they gave each other their presents. For a moment nobody spoke. Then Omar started laughing, and Leila laughed too. The gifts were useless now, but each of them understood how much the other had given.";

export default stageExercises({
  language: "en", skill: "listening", stageId: "en-listening-02", level: 1,
  input: { audio: script, source: h("Un cuento original con final irónico: dos regalos de aniversario.", "An original story with an ironic ending: two anniversary gifts.") },
  task: {
    prompt: "Sum up the story in one or two sentences: what did each person give up, and why is the ending ironic?",
    checklist: ["Both sacrifices are mentioned", "The irony is explained", "Your own words, not copied lines"],
  },
  concepts: {
    "en:gist": {
      q: h("¿Qué hace cada personaje y por qué eso hace inútil el regalo del otro?", "What does each character do, and why does that make the other's gift useless?"),
      x: h("La ironía está en que cada uno vende justo lo que el regalo del otro necesitaba. La idea principal une los dos sacrificios.", "The irony is that each one sells exactly what the other's gift needed. The main idea links both sacrifices."),
    },
    "en:result-so": {
      q: h("¿Qué palabra presenta la consecuencia de lo que alguien quería hacer?", "Which word introduces the result of what someone wanted to do?"),
      x: h("«So» presenta un resultado: quería comprar algo, así que vendió otra cosa. No confundas «so» (resultado) con «because» (causa).", "'So' introduces a result: they wanted to buy something, so they sold something else. Do not confuse 'so' (result) with 'because' (cause)."),
    },
    "en:detail": {
      q: h("¿Qué palabras exactas oíste justo después de la palabra clave de la pregunta?", "Which exact words came right after the question's key word?"),
      x: h("Un detalle se responde con lo que se dijo, no con lo que parece lógico: escucha el objeto y su complemento («a strap for a watch»).", "A detail is answered by what was said, not by what seems logical: listen for the object and what follows it ('a strap for a watch')."),
    },
    "en:contrast": {
      q: h("¿Qué palabra une una situación negativa con algo positivo que la supera?", "Which word joins a negative situation with something positive that outweighs it?"),
      x: h("«But» marca el giro: los regalos ya no sirven, pero los dos entienden el gesto. El sentido del final está después de «but».", "'But' marks the turn: the gifts are useless, but both understand the gesture. The meaning of the ending comes after 'but'."),
    },
  },
}, (make) => [
  make.listen("en:gist", undefined, h("¿Por qué sorprende el final?", "Why is the ending surprising?"), [
    ["Each one sold the thing the other's gift was for", h("Exacto: la correa necesitaba el reloj y la cesta, la bicicleta.", "Exactly: the strap needed the watch and the basket needed the bicycle.")],
    ["They forgot their anniversary", h("Se acuerdan: intercambian regalos el viernes.", "They remember: they exchange gifts on Friday.")],
    ["The presents were too expensive", h("El problema no es el precio, sino que ya no sirven.", "The problem is not the price but that the gifts no longer work.")],
  ], 0),
  make.dictation("en:result-so", "So she sold her bicycle.", ["So she sold her bicycle", "so she sold her bike"]),
  make.listen("en:detail", "Leila wanted to buy Omar a leather strap for his grandfather's old watch.", h("¿Qué quería comprar Leila?", "What did Leila want to buy?"), [
    ["A strap for a watch", h("Sí: «a leather strap for his grandfather's old watch».", "Yes: 'a leather strap for his grandfather's old watch'.")],
    ["A new watch", h("El reloj ya existe: era del abuelo.", "The watch already exists: it was his grandfather's.")],
    ["A leather bag", h("«Leather» es el material de la correa, no de una bolsa.", "'Leather' is what the strap is made of, not a bag.")],
  ], 0),
  make.cloze("en:result-so", "Omar wanted to buy Leila a basket for that bicycle, ___ he sold the watch.", "so", { audio: "Omar wanted to buy Leila a basket for that bicycle, so he sold the watch." }),
  make.listen("en:gist", "The gifts were useless now, but each of them understood how much the other had given.", h("¿Qué entendieron al final?", "What did they understand at the end?"), [
    ["How much each had given up for the other", h("Es lo que dice la última frase.", "That is what the last sentence says.")],
    ["That money is all that matters", h("El cuento dice lo contrario: importa el gesto.", "The story says the opposite: the gesture matters.")],
    ["That they should return the gifts", h("Nadie habla de devolver nada.", "Nobody talks about returning anything.")],
  ], 0),
  make.order("en:result-so", ["She", "sold", "her", "bicycle", "to", "buy", "a", "strap"]),
  make.dictation("en:detail", "Their anniversary was on Friday.", ["Their anniversary was on Friday", "Their anniversary was on friday"]),
  make.listen("en:detail", "For a moment nobody spoke. Then Omar started laughing.", h("¿Qué pasó justo después de darse los regalos?", "What happened right after they gave each other the presents?"), [
    ["There was a short silence", h("«For a moment nobody spoke»: un silencio breve.", "'For a moment nobody spoke': a short silence.")],
    ["Leila started crying", h("Leila se ríe, no llora.", "Leila laughs, she does not cry.")],
    ["Omar left the room", h("Omar se queda y se ríe.", "Omar stays and laughs.")],
  ], 0),
  make.cloze("en:contrast", "The gifts were useless now, ___ each of them understood how much the other had given.", "but", { audio: "The gifts were useless now, but each of them understood how much the other had given." }),
  make.match("en:detail", h("Une a cada persona con lo que vendió.", "Match each person with what they sold."), [["Leila", "her bicycle"], ["Omar", "the watch"]]),
  make.dictation("en:contrast", "But each of them understood.", ["But each of them understood", "but each of them understood"]),
  make.listen("en:gist", undefined, h("¿Qué título encaja mejor con la historia?", "Which title fits the story best?"), [
    ["Two gifts, one lesson", h("Recoge los dos regalos y lo que aprenden.", "It covers both gifts and what they learn.")],
    ["The lost watch", h("El reloj no se pierde: se vende.", "The watch is not lost: it is sold.")],
    ["A long bicycle trip", h("Nadie viaja en bicicleta en la historia.", "Nobody rides the bicycle in the story.")],
  ], 0),
]);
