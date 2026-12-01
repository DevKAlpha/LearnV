import { h, stageExercises } from "../build";

const script = "Every morning at six, Biscuit the cat sits on my chest and stares at me until I get up. I put the kettle on, give him his breakfast, and he goes straight back to sleep on the sofa. Last winter, though, Biscuit stopped eating and hid under the bed for two days. I was gutted. The vet said he was just a bit poorly and needed rest. By the weekend he was back to his old self, knocking pens off my desk. Honestly, I was over the moon.";

export default stageExercises({
  language: "en", skill: "listening", stageId: "en-listening-03", level: 1,
  input: { audio: script, source: h("Una historia cotidiana: la rutina de un gato y una semana difícil.", "An everyday story: a cat's routine and a difficult week.") },
  task: {
    prompt: "Sum up the story in one or two sentences: the usual routine, what went wrong and how the narrator felt at the end.",
    checklist: ["The routine and the change are both there", "One feeling is named", "Your own words, not copied lines"],
  },
  concepts: {
    "en:gist": {
      q: h("¿Cómo se siente el narrador al principio del problema y cómo al final?", "How does the narrator feel when the problem starts, and how at the end?"),
      x: h("La historia va de la preocupación al alivio: el gato enferma y luego se recupera. La idea principal recoge ese cambio.", "The story moves from worry to relief: the cat falls ill and then recovers. The main idea captures that change."),
    },
    "en:routine": {
      q: h("¿Habla de algo que pasa cada día o de algo que pasó una vez?", "Is it about something that happens every day, or something that happened once?"),
      x: h("Para rutinas se usa el presente simple: «every morning… he sits, I put, I give». El pasado («stopped», «hid») cuenta lo que pasó una vez.", "Routines use the present simple: 'every morning… he sits, I put, I give'. The past ('stopped', 'hid') tells what happened once."),
    },
    "en:british": {
      q: h("¿El contexto de esa frase es bueno o malo para el narrador?", "Is the situation around that phrase good or bad for the narrator?"),
      c: h("¿La expresión se usa justo después de una mala noticia o de una buena?", "Does the expression come right after bad news or good news?"),
      x: h("Expresiones británicas informales: «gutted» = muy triste o decepcionado; «over the moon» = muy contento; «poorly» = un poco enfermo.", "Informal British expressions: 'gutted' = very sad or disappointed; 'over the moon' = very happy; 'poorly' = a bit ill."),
    },
    "en:contrast": {
      q: h("¿Qué palabra, al final o en medio de la frase, anuncia que esta vez fue distinto?", "Which word, in the middle or at the end of a clause, says that this time was different?"),
      x: h("«Though» en medio de la frase equivale a «however»: marca un contraste con lo habitual («last winter, though…»).", "'Though' in the middle of a clause works like 'however': it contrasts with what usually happens ('last winter, though…')."),
    },
  },
}, (make) => [
  make.listen("en:british", "I was gutted.", h("En esta historia, «gutted» significa…", "In this story, 'gutted' means…"), [
    ["Very sad", h("Lo dice justo cuando el gato deja de comer.", "It comes right when the cat stops eating.")],
    ["Very hungry", h("Quien no come es el gato, y no por hambre.", "The cat is the one not eating, and not from hunger.")],
    ["Very tired", h("No habla de cansancio.", "Tiredness is not mentioned.")],
  ], 0),
  make.listen("en:british", "Honestly, I was over the moon.", h("«Over the moon» significa…", "'Over the moon' means…"), [
    ["Very happy", h("Lo dice cuando el gato ya está bien.", "It comes once the cat is well again.")],
    ["Confused", h("No hay confusión: el gato se ha recuperado.", "There is no confusion: the cat has recovered.")],
    ["Far away", h("Es una expresión, no un lugar.", "It is an expression, not a place.")],
  ], 0),
  make.listen("en:british", "The vet said he was just a bit poorly and needed rest.", h("Aquí, «poorly» significa…", "Here, 'poorly' means…"), [
    ["A little ill", h("Por eso el veterinario recomienda descanso.", "That is why the vet recommends rest.")],
    ["A little poor", h("Parece de «poor», pero en inglés británico significa enfermo.", "It looks like 'poor', but in British English it means ill.")],
    ["Badly behaved", h("El gato no se porta mal: está enfermo.", "The cat is not naughty: it is ill.")],
  ], 0),
  make.dictation("en:routine", "Every morning at six, Biscuit sits on my chest.", ["Every morning at six, Biscuit sits on my chest", "Every morning at 6, Biscuit sits on my chest", "Every morning at six Biscuit sits on my chest"]),
  make.cloze("en:routine", "Every morning I put the kettle on and ___ him his breakfast.", "give", {
    audio: "Every morning I put the kettle on and give him his breakfast.",
    diagnoses: [{ when: ["gave"], why: h("¿Es algo que pasó una vez o algo que pasa cada mañana?", "Did it happen once, or does it happen every morning?") }],
  }),
  make.listen("en:gist", undefined, h("¿Cómo cambia la historia?", "How does the story change?"), [
    ["From worry to relief", h("Primero «gutted», al final «over the moon».", "First 'gutted', in the end 'over the moon'.")],
    ["From happiness to anger", h("Nadie se enfada en la historia.", "Nobody gets angry in the story.")],
    ["From boredom to fear", h("El final es de alivio, no de miedo.", "The ending is relief, not fear.")],
  ], 0),
  make.order("en:routine", ["He", "goes", "straight", "back", "to", "sleep"]),
  make.cloze("en:contrast", "Last winter, ___, Biscuit stopped eating.", "though", { audio: "Last winter, though, Biscuit stopped eating." }),
  make.listen("en:routine", "Biscuit stopped eating and hid under the bed for two days.", h("¿Cuánto tiempo se escondió?", "How long did he hide?"), [
    ["Two days", h("Sí: «for two days».", "Yes: 'for two days'.")],
    ["Two weeks", h("Se recupera antes del fin de semana.", "He is better by the weekend.")],
    ["One night", h("Dice dos días, no una noche.", "It says two days, not one night.")],
  ], 0),
  make.dictation("en:gist", "By the weekend he was back to his old self.", ["By the weekend he was back to his old self", "By the weekend, he was back to his old self"]),
  make.match("en:british", h("Une cada expresión con su significado.", "Match each expression with its meaning."), [["gutted", "very sad"], ["over the moon", "very happy"], ["poorly", "a bit ill"]]),
  make.listen("en:routine", "I put the kettle on, give him his breakfast, and he goes straight back to sleep.", h("¿Qué hace el gato después de desayunar?", "What does the cat do after breakfast?"), [
    ["He goes back to sleep", h("«Goes straight back to sleep on the sofa».", "'Goes straight back to sleep on the sofa'.")],
    ["He sits on the narrator's chest", h("Eso lo hace antes, para despertarlo.", "He does that earlier, to wake the narrator up.")],
    ["He knocks pens off the desk", h("Eso lo hace cuando ya está recuperado.", "He does that once he has recovered.")],
  ], 0),
]);
