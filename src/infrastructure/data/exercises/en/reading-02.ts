import { h, stageExercises } from "../build";

const cole = "Hi Mina, I have attached the revised timetable. Please confirm by noon whether the Tuesday seminar conflicts with your lab. Best, Dr Cole";
const park = "Dear students, the essay deadline has moved from Friday to Monday. Upload your file to the portal, not by email. Kind regards, Ms Park";
const leo = "Hi team, could you send me your slides by Wednesday? I will combine them before Thursday's rehearsal. Thanks, Leo";

export default stageExercises({
  language: "en", skill: "reading", stageId: "en-reading-02", level: 1,
  concepts: {
    "en:email-purpose": {
      q: h("¿Qué quiere conseguir quien escribe: informar, pedir algo o cancelar?", "What does the writer want: to inform, to ask for something or to cancel?"),
      x: h("El propósito suele estar en la petición («please…», «could you…») o en el cambio que se anuncia. El adjunto y los saludos son contexto.", "The purpose is usually in the request ('please…', 'could you…') or in the change announced. Attachments and greetings are context."),
    },
    "en:next-action": {
      q: h("¿Qué verbo de petición o imperativo indica lo que tiene que hacer el lector?", "Which request or imperative verb tells the reader what to do?"),
      x: h("La acción siguiente está en el imperativo o la petición («please confirm», «upload»), junto con su plazo («by noon», «by Wednesday»).", "The next action is in the imperative or request ('please confirm', 'upload'), together with its deadline ('by noon', 'by Wednesday')."),
    },
    "en:polite-requests": {
      q: h("¿La frase suena a orden directa o a petición cortés?", "Does the sentence sound like a direct order or a polite request?"),
      x: h("Para pedir con cortesía: «Could you…?», «Would you…?», «Please…». Tras «could» va el verbo sin «to», y «please» va con el imperativo en forma base: «Please confirm».", "Polite requests: 'Could you…?', 'Would you…?', 'Please…'. After 'could' the verb has no 'to', and 'please' takes the base imperative: 'Please confirm'."),
    },
  },
}, (make) => [
  make.choice("en:email-purpose", h("¿Por qué escribió el Dr. Cole?", "Why did Dr Cole write?"), [
    ["To ask Mina to confirm a possible timetable conflict", h("La petición es confirmar si hay conflicto.", "The request is to confirm whether there is a conflict.")],
    ["To cancel the Tuesday seminar", h("El seminario no se cancela: puede chocar con el laboratorio.", "The seminar is not cancelled: it may clash with the lab.")],
    ["To send Mina her lab results", h("El adjunto es el horario, no unos resultados.", "The attachment is the timetable, not results.")],
  ], 0, { passage: cole }),
  make.choice("en:next-action", h("¿Qué debe hacer Mina, y para cuándo?", "What must Mina do, and by when?"), [
    ["Reply by noon about the conflict", h("«Please confirm by noon».", "'Please confirm by noon'.")],
    ["Attend the seminar on Tuesday", h("Se le pide confirmar, no asistir.", "She is asked to confirm, not to attend.")],
    ["Revise the timetable herself", h("El horario ya está revisado y adjunto.", "The timetable is already revised and attached.")],
  ], 0, { passage: cole }),
  make.choice("en:email-purpose", h("¿Cuál es el propósito del correo?", "What is the purpose of the email?"), [
    ["To announce a new deadline and how to submit", h("Cambia la fecha y explica cómo entregar.", "It moves the date and explains how to submit.")],
    ["To ask for essays by email", h("Dice lo contrario: «not by email».", "It says the opposite: 'not by email'.")],
    ["To cancel the essay", h("El ensayo sigue: solo cambia la fecha.", "The essay remains: only the date changes.")],
  ], 0, { passage: park }),
  make.choice("en:next-action", h("¿Cómo deben entregar los estudiantes?", "How should students submit?"), [
    ["Through the portal", h("«Upload your file to the portal».", "'Upload your file to the portal'.")],
    ["By email", h("El correo lo descarta expresamente.", "The email rules it out explicitly.")],
    ["In class on Friday", h("El viernes era la fecha antigua.", "Friday was the old date.")],
  ], 0, { passage: park }),
  make.cloze("en:polite-requests", "___ you send me your slides by Wednesday?", ["could", "can", "would"]),
  make.transform("en:polite-requests", h("Hazla más cortés con «Could you…?».", "Make it more polite with 'Could you…?'."), "Send me the file.", ["Could you send me the file", "Could you please send me the file", "Could you send me the file, please"]),
  make.choice("en:next-action", h("¿Por qué necesita Leo las diapositivas el miércoles?", "Why does Leo need the slides on Wednesday?"), [
    ["To combine them before the rehearsal", h("Las unirá antes del ensayo del jueves.", "He will combine them before Thursday's rehearsal.")],
    ["Because the rehearsal is on Wednesday", h("El ensayo es el jueves.", "The rehearsal is on Thursday.")],
    ["To mark them", h("No habla de corregirlas.", "He does not mention marking them.")],
  ], 0, { passage: leo }),
  make.order("en:next-action", ["Please", "confirm", "by", "noon"]),
  make.translate("en:polite-requests", "¿Podrías confirmar la hora, por favor?", ["Could you confirm the time, please", "Could you please confirm the time", "Can you confirm the time, please", "Could you confirm the time"]),
  make.spot("en:polite-requests", ["Please", "confirms", "by", "noon."], 1, "confirm"),
  make.match("en:email-purpose", h("Une cada fórmula de correo con su sentido.", "Match each email phrase with its meaning."), [["Please confirm", "Confirma, por favor"], ["I have attached", "He adjuntado"], ["Kind regards", "Saludos cordiales"]]),
  make.cloze("en:next-action", "Upload your file to the portal, ___ by email.", "not"),
]);
