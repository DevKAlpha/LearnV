import { h, stageExercises } from "../build";

const script = "Last Saturday, my cousin Mia and I drove to the beach early, because the forecast said it would be thirty-two degrees by noon. We got there at half past seven, and the car park was already half full. First, we went for a swim, but the water was colder than we expected. Then we bought two coffees and sat under an umbrella. Around eleven, a lifeguard told everyone to leave the water, because the waves were getting stronger. We weren't happy, but we stayed on the sand and played cards. In the end, it was a calm day, and we were home before the afternoon traffic.";

export default stageExercises({
  language: "en", skill: "listening", stageId: "en-listening-01", level: 1,
  input: { audio: script, source: h("Una historia corta: un sábado de playa con una prima.", "A short story: a Saturday at the beach with a cousin.") },
  task: {
    prompt: "Sum up the beach day in one or two sentences: what changed and why?",
    checklist: ["The main idea comes first", "One detail with a time or a number", "Your own words, not copied lines"],
  },
  concepts: {
    "en:gist": {
      q: h("¿Qué cambia entre el principio y el final de lo que oíste?", "What changes between the start and the end of what you heard?"),
      x: h("La idea principal resume todo el relato, no un detalle suelto. Descarta las opciones que exageran o que no se dicen.", "The main idea sums up the whole story, not one detail. Rule out options that exaggerate or are never said."),
    },
    "en:detail": {
      q: h("¿Qué palabras exactas oíste justo antes del dato que buscas?", "Which exact words did you hear just before the detail you need?"),
      c: h("¿Tu opción coincide con lo que se dijo o solo suena parecida?", "Does your option match what was said, or does it only sound similar?"),
      x: h("Para un detalle, busca la palabra clave de la pregunta y escucha lo que viene justo después. «Half past seven» son las 7:30.", "For a detail, find the question's key word and listen to what comes right after it. 'Half past seven' is 7:30."),
    },
    "en:sequence": {
      q: h("¿Qué palabra suele abrir la primera acción de una historia?", "Which word usually opens the earliest action in a story?"),
      x: h("Los marcadores de secuencia (first, then, around eleven, in the end) ordenan la historia: síguelos a ellos, no el orden de las opciones.", "Sequence markers (first, then, around eleven, in the end) order the story: follow them, not the order of the options."),
    },
    "en:contrast": {
      q: h("¿Qué palabra une dos ideas que chocan entre sí?", "Which word joins two ideas that clash?"),
      x: h("«But» une dos ideas opuestas en la misma frase: nadar y que el agua estuviera fría; no estar contentos y quedarse igualmente.", "'But' joins two opposite ideas in one sentence: going for a swim and the cold water; not being happy and staying anyway."),
    },
  },
}, (make) => [
  make.listen("en:gist", undefined, h("¿De qué trata sobre todo la historia?", "What is the story mainly about?"), [
    ["A calm beach day that changes after a lifeguard's warning", h("Sí: resume el principio, el cambio y el final.", "Yes: it sums up the start, the change and the end.")],
    ["A dangerous rescue at sea", h("Nadie necesita ser rescatado: solo hay un aviso.", "Nobody needs rescuing: there is only a warning.")],
    ["A long drive in heavy traffic", h("Vuelven a casa antes del tráfico: es un detalle, no el tema.", "They get home before the traffic: a detail, not the topic.")],
  ], 0),
  make.listen("en:detail", "We got there at half past seven, and the car park was already half full.", h("¿A qué hora llegaron?", "What time did they arrive?"), [
    ["7:30", h("Correcto: «half past seven».", "Right: 'half past seven'.")],
    ["6:45", h("Eso sería «quarter to seven».", "That would be 'quarter to seven'.")],
    ["8:30", h("La hora es la siete, no la ocho.", "The hour is seven, not eight.")],
  ], 0),
  make.dictation("en:detail", "It would be thirty-two degrees by noon.", ["It would be thirty-two degrees by noon", "It would be thirty two degrees by noon", "It would be 32 degrees by noon"]),
  make.cloze("en:contrast", "First, we went for a swim, ___ the water was colder than we expected.", "but", { audio: "First, we went for a swim, but the water was colder than we expected." }),
  make.listen("en:detail", "Around eleven, a lifeguard told everyone to leave the water, because the waves were getting stronger.", h("¿Por qué tuvieron que salir del agua?", "Why did they have to leave the water?"), [
    ["The waves were getting stronger", h("Es la causa que sigue a «because».", "It is the reason that follows 'because'.")],
    ["The water was too cold", h("El agua estaba fría antes, pero no es lo que dijo el socorrista.", "The water was cold earlier, but that is not what the lifeguard said.")],
    ["It was time for lunch", h("No se menciona la comida.", "Lunch is never mentioned.")],
  ], 0),
  make.order("en:sequence", ["a swim", "two coffees", "the lifeguard's warning", "a game of cards"], { prompt: h("Ordena lo que pasó, de lo primero a lo último.", "Put what happened in order, from first to last.") }),
  make.dictation("en:contrast", "We weren't happy, but we stayed on the sand.", ["We weren't happy, but we stayed on the sand", "We were not happy, but we stayed on the sand", "We weren't happy but we stayed on the sand"]),
  make.listen("en:detail", "Then we bought two coffees and sat under an umbrella.", h("¿Dónde se sentaron?", "Where did they sit?"), [
    ["Under an umbrella", h("Sí: «sat under an umbrella».", "Yes: 'sat under an umbrella'.")],
    ["In the car", h("El coche solo aparece al llegar.", "The car only appears when they arrive.")],
    ["Next to the lifeguard", h("El socorrista aparece más tarde y no se sientan con él.", "The lifeguard appears later and they do not sit with him.")],
  ], 0),
  make.cloze("en:detail", "The car park was already ___ full.", "half", { audio: "The car park was already half full." }),
  make.listen("en:gist", "We weren't happy, but we stayed on the sand and played cards.", h("¿Cómo se sintieron al tener que salir del agua?", "How did they feel when they had to leave the water?"), [
    ["Disappointed, but they made the best of it", h("No estaban contentos, pero se quedaron y jugaron a las cartas.", "They were not happy, but they stayed and played cards.")],
    ["Frightened and ready to go home", h("Se quedan en la arena: no se van asustados.", "They stay on the sand: they do not leave in fear.")],
    ["Angry with the lifeguard", h("No hay quejas contra el socorrista.", "There is no complaint about the lifeguard.")],
  ], 0),
  make.dictation("en:sequence", "In the end, it was a calm day.", ["In the end, it was a calm day", "In the end it was a calm day"]),
  make.cloze("en:sequence", "___, we went for a swim.", "first", { audio: "First, we went for a swim." }),
]);
