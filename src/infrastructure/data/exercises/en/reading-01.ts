import { h, stageExercises } from "../build";

const library = "LIBRARY NOTICE: The second floor closes at 18:00 on Friday. Return reserved books at the ground-floor desk before 17:30.";
const gym = "GYM NOTICE: From 1 March, students must show their ID card at the entrance. Guests may enter only with a member, Monday to Friday.";

export default stageExercises({
  language: "en", skill: "reading", stageId: "en-reading-01", level: 1,
  concepts: {
    "en:scan-detail": {
      q: h("¿Qué palabra de la pregunta aparece también en el aviso, y qué dice justo al lado?", "Which word from the question also appears in the notice, and what does it say right next to it?"),
      x: h("Para buscar un dato, localiza la palabra clave de la pregunta en el texto y lee solo esa frase. Las opciones falsas mezclan datos de otras frases.", "To find a detail, locate the question's key word in the text and read only that sentence. Wrong options mix details from other sentences."),
    },
    "en:obligation": {
      q: h("¿La frase obliga, aconseja o solo permite?", "Does the sentence oblige, advise or only allow?"),
      x: h("Obligación: must, have to, need to. Permiso: may, can. Prohibición: must not. Un modal nunca lleva -s ni «to» detrás: «she must show», no «she musts» ni «must to».", "Obligation: must, have to, need to. Permission: may, can. Prohibition: must not. A modal never takes -s or 'to' after it: 'she must show', not 'she musts' or 'must to'."),
    },
    "en:time-limits": {
      q: h("¿La hora marca el límite para hacer algo una vez, o hasta cuándo dura algo?", "Is the time a deadline for doing something once, or how long something lasts?"),
      x: h("«Before» y «by» marcan un límite para algo puntual («return it before 17:30»). «Until» indica que algo continúa hasta ese momento («open until 16:00»).", "'Before' and 'by' set a deadline for a single action ('return it before 17:30'). 'Until' says something continues up to that time ('open until 16:00')."),
    },
    "en:notice-purpose": {
      q: h("¿Qué cambia para el lector después de leer el aviso?", "What changes for the reader after reading the notice?"),
      x: h("El propósito de un aviso es la acción o el cambio que comunica (una sala nueva, una regla nueva), no un detalle suelto del texto.", "A notice's purpose is the action or change it communicates (a new room, a new rule), not one detail in the text."),
    },
  },
}, (make) => [
  make.choice("en:scan-detail", h("¿Qué debe hacer un estudiante con un libro reservado?", "What must a student with a reserved book do?"), [
    ["Return it at the ground-floor desk before 17:30", h("Lo dice la segunda frase, con lugar y hora.", "The second sentence says so, with place and time.")],
    ["Leave it on the second floor before 18:00", h("Mezcla la planta y la hora de cierre de la primera frase.", "It mixes the floor and closing time from the first sentence.")],
    ["Keep it until Monday", h("El aviso no menciona el lunes.", "The notice never mentions Monday.")],
  ], 0, { passage: library }),
  make.choice("en:obligation", h("¿Quién puede entrar acompañado de un socio?", "Who can enter with a member?"), [
    ["Guests, on weekdays", h("«Guests may enter only with a member, Monday to Friday».", "'Guests may enter only with a member, Monday to Friday'.")],
    ["Guests, any day", h("Solo de lunes a viernes.", "Only Monday to Friday.")],
    ["Only staff", h("El aviso habla de estudiantes e invitados.", "The notice is about students and guests.")],
  ], 0, { passage: gym }),
  make.cloze("en:time-limits", "Return the books ___ 17:30.", ["before", "by"], {
    diagnoses: [{ when: ["until"], why: h("Devolver un libro es algo puntual: ¿«until» marca un límite o una duración?", "Returning a book happens once: does 'until' set a deadline or a duration?") }],
  }),
  make.cloze("en:obligation", "Students ___ show their ID card at the entrance.", ["must", "have to", "need to"], {
    diagnoses: [{ when: ["can", "may"], why: h("¿El aviso permite enseñar el carné o lo exige?", "Does the notice allow showing the card, or require it?") }],
  }),
  make.choice("en:notice-purpose", h("¿Cuál es el propósito principal del aviso?", "What is the main purpose of the notice?"), [
    ["To announce a new room for today's class", h("Comunica el cambio: B12 en lugar de A3.", "It announces the change: B12 instead of A3.")],
    ["To cancel the class", h("La clase se da; solo cambia de aula.", "The class happens; only the room changes.")],
    ["To change the class time", h("La hora sigue siendo las 14:00.", "The time is still 14:00.")],
  ], 0, { passage: "CHANGE OF ROOM: Today's Korean class (14:00) will take place in room B12, not A3." }),
  make.transform("en:obligation", h("Reescribe la petición como una norma con «must».", "Rewrite the request as a rule with 'must'."), "Please return the keys before you leave.", ["You must return the keys before you leave", "You must return the keys before leaving"]),
  make.order("en:time-limits", ["Return", "the", "books", "before", "17:30"]),
  make.translate("en:obligation", "Hay que enseñar el carné en la entrada.", [
    "You must show your ID card at the entrance", "You have to show your ID card at the entrance", "You need to show your ID card at the entrance",
    "You must show your ID at the entrance", "You have to show your ID at the entrance",
  ]),
  make.choice("en:time-limits", h("¿Puedes ir a las 16:30?", "Can you go at 16:30?"), [
    ["No, it closes at 16:00", h("«Until 16:00»: abierto hasta esa hora y no después.", "'Until 16:00': open up to that time, not after.")],
    ["Yes, it opens at 16:00", h("«Until» no indica cuándo abre.", "'Until' does not say when it opens.")],
    ["Yes, 'until' means after", h("«Until» significa «hasta», no «después de».", "'Until' means 'up to', not 'after'.")],
  ], 0, { passage: "STUDENT OFFICE: Open Monday to Thursday until 16:00." }),
  make.match("en:scan-detail", h("Une cada palabra de los avisos con su significado.", "Match each notice word with its meaning."), [["closes", "cierra"], ["reserved", "reservado"], ["entrance", "entrada"]]),
  make.spot("en:obligation", ["Students", "musts", "show", "their", "ID", "card."], 1, "must"),
  make.choice("en:scan-detail", h("¿Cuánto cuestan 12 páginas en un día?", "How much do 12 pages cost in one day?"), [
    ["10 cents", h("10 gratis y 2 extra a 5 céntimos.", "10 free and 2 extra at 5 cents each.")],
    ["60 cents", h("Las 10 primeras son gratis.", "The first 10 pages are free.")],
    ["Nothing", h("Solo las 10 primeras son gratis.", "Only the first 10 are free.")],
  ], 0, { passage: "PRINTING: 10 pages free per day. Each extra page costs 5 cents. Colour printing is on the first floor only." }),
]);
