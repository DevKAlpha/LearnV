import { h, stageExercises } from "../build";

const script = "Next on the show is a song that sounds happy but feels a little nervous. The ukulele is bright and fast, and the chorus repeats the same line again and again, so it stays in your head. But listen to the words: the singer talks about being scared of the dark, running late and not knowing what to say. That contrast is the point. The music invites you to dance, while the lyrics describe someone who is not completely comfortable.";

export default stageExercises({
  language: "en", skill: "listening", stageId: "en-listening-06", level: 2,
  input: { audio: script, source: h("Una presentadora de radio presenta una canción (texto original).", "A radio host introduces a song (original text).") },
  task: {
    prompt: "Sum up the host's point in one or two sentences: how do the music and the lyrics differ?",
    checklist: ["The contrast is clear", "One word for the mood of each part", "Your own words, not copied lines"],
  },
  concepts: {
    "en:gist": {
      q: h("¿Qué dos partes de la canción compara la presentadora?", "Which two parts of the song does the host compare?"),
      x: h("La idea principal es un contraste: la música suena alegre, pero la letra habla de inquietud. Una opción que solo describe una parte se queda corta.", "The main idea is a contrast: the music sounds cheerful, but the lyrics talk about unease. An option that describes only one part falls short."),
    },
    "en:contrast-while": {
      q: h("¿Qué palabra une dos frases que se oponen dentro de la misma oración?", "Which word joins two opposing clauses in one sentence?"),
      x: h("«While» y «whereas» contrastan dos hechos a la vez («the music invites you to dance, while the lyrics…»). «But» también sirve, con un tono más simple.", "'While' and 'whereas' contrast two facts at once ('the music invites you to dance, while the lyrics…'). 'But' also works, more simply."),
    },
    "en:mood": {
      q: h("¿La palabra describe una sensación agradable o incómoda?", "Does the word describe a pleasant feeling or an uncomfortable one?"),
      x: h("Vocabulario de ánimo: «bright» (alegre, luminoso), «nervous» y «uneasy» (inquieto), «comfortable» (a gusto). «Uneasy» es lo contrario de «relaxed».", "Mood words: 'bright' (cheerful, lively), 'nervous' and 'uneasy' (worried), 'comfortable' (at ease). 'Uneasy' is the opposite of 'relaxed'."),
    },
    "en:hook": {
      q: h("¿Qué parte de la canción se repite y qué efecto tiene eso?", "Which part of the song repeats, and what effect does that have?"),
      x: h("El estribillo («chorus») repite la misma frase, «so it stays in your head»: la repetición hace la canción memorable. Ese gancho se llama «hook».", "The chorus repeats the same line, 'so it stays in your head': repetition makes a song memorable. That catchy part is called the hook."),
    },
  },
}, (make) => [
  make.listen("en:gist", undefined, h("¿Cuál es la idea principal de la presentadora?", "What is the host's main point?"), [
    ["The cheerful music contrasts with uneasy lyrics", h("Recoge las dos partes del contraste.", "It covers both sides of the contrast.")],
    ["The song is too fast to dance to", h("Dice que la música invita a bailar.", "She says the music invites you to dance.")],
    ["The singer teaches the ukulele", h("El ukelele es un instrumento de la canción, no una clase.", "The ukulele is an instrument in the song, not a lesson.")],
  ], 0),
  make.listen("en:mood", "The ukulele is bright and fast.", h("¿Cómo suena el instrumento?", "How does the instrument sound?"), [
    ["Cheerful and quick", h("«Bright and fast».", "'Bright and fast'.")],
    ["Slow and sad", h("Es lo contrario de «fast».", "That is the opposite of 'fast'.")],
    ["Quiet and calm", h("«Bright» no significa tranquilo.", "'Bright' does not mean calm.")],
  ], 0),
  make.cloze("en:contrast-while", "The music invites you to dance, ___ the lyrics describe someone who is not comfortable.", ["while", "whereas", "but"], { audio: "The music invites you to dance, while the lyrics describe someone who is not comfortable." }),
  make.dictation("en:hook", "The chorus repeats the same line again and again.", ["The chorus repeats the same line again and again", "the chorus repeats the same line again and again"]),
  make.listen("en:hook", undefined, h("¿Por qué se queda la canción en la cabeza?", "Why does the song stay in your head?"), [
    ["The chorus repeats the same line", h("Es la razón que da con «so».", "It is the reason she gives with 'so'.")],
    ["It is very long", h("No habla de la duración.", "She does not mention length.")],
    ["The singer shouts", h("No se dice nada de gritos.", "Nothing is said about shouting.")],
  ], 0),
  make.match("en:mood", h("Une cada palabra con su sinónimo.", "Match each word with a synonym."), [["bright", "cheerful"], ["nervous", "worried"], ["comfortable", "relaxed"]]),
  make.order("en:contrast-while", ["It", "sounds", "happy", "but", "feels", "nervous"]),
  make.listen("en:gist", "The singer talks about being scared of the dark, running late and not knowing what to say.", h("¿Qué preocupación NO se menciona?", "Which worry is NOT mentioned?"), [
    ["Losing a phone", h("Correcto: no aparece en la lista.", "Right: it is not in the list.")],
    ["Being scared of the dark", h("Sí se menciona: es la primera.", "It is mentioned: it comes first.")],
    ["Running late", h("Sí se menciona: es la segunda.", "It is mentioned: it comes second.")],
  ], 0),
  make.dictation("en:gist", "That contrast is the point.", ["That contrast is the point", "that contrast is the point"]),
  make.cloze("en:mood", "The lyrics describe someone who is not completely ___.", "comfortable", { audio: "The lyrics describe someone who is not completely comfortable." }),
  make.choice("en:mood", h("¿Qué palabra es lo contrario de «uneasy»?", "Which word is the opposite of 'uneasy'?"), [
    ["Relaxed", h("«Uneasy» es inquieto; lo contrario es tranquilo.", "'Uneasy' is worried; the opposite is calm.")],
    ["Nervous", h("Es un sinónimo, no un contrario.", "It is a synonym, not an opposite.")],
    ["Uncomfortable", h("También significa incómodo: es casi lo mismo.", "It also means ill at ease: almost the same.")],
  ], 0),
  make.listen("en:contrast-while", undefined, h("¿Qué descripción encaja con la canción?", "Which description fits the song?"), [
    ["A happy sound with nervous words", h("Es el contraste que describe.", "It is the contrast she describes.")],
    ["A sad sound with happy words", h("Es al revés.", "It is the other way round.")],
    ["A quiet song with no chorus", h("Tiene estribillo y suena rápida.", "It has a chorus and sounds fast.")],
  ], 0),
]);
