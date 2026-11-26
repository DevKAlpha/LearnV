import { h, stageExercises } from "../build";

const script = "Here is the news. First, the city of Riverton will open three new public libraries next spring. The council says the libraries will stay open until ten p.m. on weekdays. In other news, a local high school team has won a national robotics competition. The students built a robot that sorts plastic for recycling. Finally, the weather: expect light rain on Monday and sunny skies from Wednesday.";

export default stageExercises({
  language: "en", skill: "listening", stageId: "en-listening-04", level: 1,
  input: { audio: script, source: h("Un boletín de noticias inventado, leído despacio y en tono neutro.", "An invented news bulletin, read slowly and in a neutral tone.") },
  task: {
    prompt: "Sum up the bulletin in one or two sentences: name each topic and its key fact.",
    checklist: ["Every topic is named", "One fact per topic", "A neutral tone, like the newsreader"],
  },
  concepts: {
    "en:topic-change": {
      q: h("¿Qué expresión usa el locutor para pasar de una noticia a otra?", "Which expression does the newsreader use to move from one story to the next?"),
      x: h("Las noticias se separan con señales fijas: «first», «in other news», «finally». Cuéntalas para saber cuántas hay.", "News items are separated by fixed signals: 'first', 'in other news', 'finally'. Count them to know how many there are."),
    },
    "en:detail": {
      q: h("¿Qué palabra clave de la pregunta oíste y qué vino justo después?", "Which key word of the question did you hear, and what came right after it?"),
      x: h("Los datos de una noticia (cuándo, cuántos, qué) van justo después del verbo principal. Comprueba que tu opción dice lo mismo, no algo parecido.", "The facts of a news item (when, how many, what) come right after the main verb. Check that your option says the same, not something similar."),
    },
    "en:reporting": {
      q: h("¿El hablante da su opinión o cuenta lo que dice otra persona?", "Does the speaker give an opinion, or report someone else's words?"),
      x: h("Las noticias neutras atribuyen la información: «the council says…». Evitan opiniones («amazing», «sadly») y emociones personales.", "Neutral news attributes information: 'the council says…'. It avoids opinions ('amazing', 'sadly') and personal feelings."),
    },
  },
}, (make) => [
  make.listen("en:topic-change", undefined, h("¿Cuántas noticias hay, contando el tiempo?", "How many items are there, including the weather?"), [
    ["Three", h("Bibliotecas, robótica y el tiempo.", "Libraries, robotics and the weather.")],
    ["Two", h("Falta contar el tiempo, que empieza con «finally».", "You missed the weather, which starts with 'finally'.")],
    ["Four", h("La frase del consejo pertenece a la noticia de las bibliotecas.", "The council's sentence belongs to the library story.")],
  ], 0),
  make.listen("en:topic-change", "In other news, a local high school team has won a national robotics competition.", h("¿Qué expresión indica que empieza un tema nuevo?", "Which phrase tells you a new topic starts?"), [
    ["In other news", h("Es la señal típica para cambiar de noticia.", "It is the typical signal to change story.")],
    ["A local high school team", h("Es el sujeto de la noticia, no la señal.", "It is the subject of the story, not the signal.")],
    ["Has won", h("Es el verbo: da el dato, no cambia de tema.", "It is the verb: it gives the fact, it does not change topic.")],
  ], 0),
  make.dictation("en:detail", "The libraries will stay open until ten p.m. on weekdays.", ["The libraries will stay open until ten p.m. on weekdays", "The libraries will stay open until 10 p.m. on weekdays", "The libraries will stay open until ten pm on weekdays", "The libraries will stay open until 10 pm on weekdays"]),
  make.listen("en:detail", "The city of Riverton will open three new public libraries next spring.", h("¿Cuándo abrirán las bibliotecas?", "When will the libraries open?"), [
    ["Next spring", h("Sí: «next spring».", "Yes: 'next spring'.")],
    ["This spring", h("«Next», no «this».", "'Next', not 'this'.")],
    ["Next week", h("La estación es la primavera, no una semana.", "It is a season, spring, not a week.")],
  ], 0),
  make.cloze("en:reporting", "The council ___ the libraries will stay open until ten p.m.", "says", {
    audio: "The council says the libraries will stay open until ten p.m.",
    diagnoses: [{ when: ["say"], why: h("¿«The council» es tercera persona del singular?", "Is 'the council' third person singular?") }],
  }),
  make.listen("en:detail", "The students built a robot that sorts plastic for recycling.", h("¿Qué hace el robot de los estudiantes?", "What does the students' robot do?"), [
    ["It sorts plastic for recycling", h("Sí: «sorts plastic for recycling».", "Yes: 'sorts plastic for recycling'.")],
    ["It cleans classrooms", h("No se habla de limpiar aulas.", "Cleaning classrooms is never mentioned.")],
    ["It makes plastic bottles", h("Separa plástico; no lo fabrica.", "It sorts plastic; it does not make it.")],
  ], 0),
  make.order("en:topic-change", ["In", "other", "news,", "a", "local", "team", "has", "won"]),
  make.listen("en:reporting", undefined, h("¿Cómo suena el locutor?", "How does the newsreader sound?"), [
    ["Neutral, giving facts", h("Da datos y atribuye la información.", "They give facts and attribute information.")],
    ["Excited and personal", h("No hay exclamaciones ni opiniones.", "There are no exclamations or opinions.")],
    ["Worried and critical", h("No critica a nadie.", "They criticise nobody.")],
  ], 0),
  make.dictation("en:detail", "Expect light rain on Monday.", ["Expect light rain on Monday", "expect light rain on monday"]),
  make.cloze("en:topic-change", "___, the weather.", "finally", { audio: "Finally, the weather." }),
  make.choice("en:reporting", h("¿Qué frase suena a noticia neutra?", "Which sentence sounds like neutral news?"), [
    ["The council says the libraries will open in spring.", h("Atribuye el dato y no opina.", "It attributes the fact and gives no opinion.")],
    ["I think the new libraries are amazing!", h("«I think» y «amazing» son opinión.", "'I think' and 'amazing' are opinion.")],
    ["Sadly, nobody will use them.", h("«Sadly» expresa una emoción y adivina el futuro.", "'Sadly' expresses a feeling and guesses the future.")],
  ], 0),
  make.dictation("en:detail", "A local high school team has won a national robotics competition.", ["A local high school team has won a national robotics competition", "A local high-school team has won a national robotics competition"]),
]);
