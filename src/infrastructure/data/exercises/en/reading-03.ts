import { h, stageExercises } from "../build";

export default stageExercises({
  language: "en", skill: "reading", stageId: "en-reading-03", level: 1,
  concepts: {
    "en:table-scan": {
      q: h("¿Qué columna o dato de la tabla responde exactamente a la pregunta?", "Which column or detail of the table answers the question exactly?"),
      x: h("En una tabla, cruza la condición de la pregunta (día, modalidad, precio) con cada fila y descarta las que fallan en algún dato.", "In a table, check the question's condition (day, format, price) against each row and rule out the rows that fail on any detail."),
    },
    "en:constraints": {
      q: h("¿Qué condición de la persona descarta alguna de las opciones?", "Which condition of the person rules out one of the options?"),
      x: h("Las restricciones («works Monday», «needs a remote session», «only») eliminan opciones: compara cada opción con todas las condiciones, no solo con la primera.", "Constraints ('works Monday', 'needs a remote session', 'only') remove options: check each option against every condition, not just the first."),
    },
    "en:days-times": {
      q: h("¿Es un día, una hora o una parte del día?", "Is it a day, a clock time or a part of the day?"),
      x: h("«On» + día (on Tuesday), «at» + hora (at 14:00), «in» + parte del día o mes (in the morning, in May). Con los días de la semana no se usa «the».", "'On' + day (on Tuesday), 'at' + clock time (at 14:00), 'in' + part of the day or month (in the morning, in May). Weekdays take no 'the'."),
    },
  },
}, (make) => [
  make.choice("en:constraints", h("¿Qué taller le sirve a Leo?", "Which workshop fits Leo?"), [
    ["Workshop B", h("Martes y en línea: cumple las dos condiciones.", "Tuesday and online: it meets both conditions.")],
    ["Workshop A", h("Es el lunes, y Leo trabaja los lunes.", "It is on Monday, when Leo works.")],
    ["Workshop C", h("Es presencial, en el aula 7.", "It is in person, in room 7.")],
  ], 0, { passage: "Workshop A: Mon 09:00, room 4. Workshop B: Tue 14:00, online. Workshop C: Wed 09:00, room 7. Leo works on Mondays and needs a remote session." }),
  make.choice("en:constraints", h("¿Qué autobús puede coger Ana?", "Which bus can Ana take?"), [
    ["Bus 12", h("Circula hasta las 22:00, después de su clase.", "It runs until 22:00, after her class.")],
    ["Bus 30", h("El último sale a las 20:00, antes de que termine.", "The last one is at 20:00, before she finishes.")],
    ["Neither", h("El 12 sigue circulando a las 21:15.", "Bus 12 is still running at 21:15.")],
  ], 0, { passage: "Bus 12: every 20 min, 07:00–22:00. Bus 30: every 10 min, 06:00–20:00. Ana finishes class at 21:15." }),
  make.choice("en:table-scan", h("¿Puedes ir al gimnasio el sábado a las 15:00?", "Can you go to the gym on Saturday at 15:00?"), [
    ["No, it closes at 14:00 on Saturdays", h("El sábado abre de 09:00 a 14:00.", "On Saturday it opens 09:00–14:00.")],
    ["Yes, it is open all day", h("Ese horario es de lunes a viernes.", "That is the Monday–Friday timetable.")],
    ["Only on Sunday", h("El domingo está cerrado.", "It is closed on Sunday.")],
  ], 0, { passage: "Gym: Mon–Fri 07:00–21:00; Sat 09:00–14:00; Sun closed." }),
  make.cloze("en:days-times", "The workshop is ___ Tuesday.", "on", {
    diagnoses: [{ when: ["in", "at"], why: h("¿Qué preposición va con los días de la semana?", "Which preposition goes with days of the week?") }],
  }),
  make.cloze("en:days-times", "It starts ___ 14:00.", "at", {
    diagnoses: [{ when: ["on", "in"], why: h("¿Qué preposición va con una hora del reloj?", "Which preposition goes with a clock time?") }],
  }),
  make.cloze("en:constraints", "Guests can enter ___ with a member.", "only"),
  make.transform("en:constraints", h("Une las dos frases con «but».", "Join the two sentences with 'but'."), "Workshop C is in room 7. Leo needs an online session.", "Workshop C is in room 7, but Leo needs an online session"),
  make.order("en:table-scan", ["The", "bus", "runs", "every", "20", "minutes"]),
  make.translate("en:days-times", "La clase es el lunes a las nueve.", ["The class is on Monday at nine", "The class is on Monday at 9", "The class is at nine on Monday", "The class is on Monday at nine o'clock", "The lesson is on Monday at nine"], {
    diagnoses: [{ includes: "the monday", why: h("¿Los días de la semana llevan «the» en inglés?", "Do weekdays take 'the' in English?") }],
  }),
  make.spot("en:days-times", ["The", "seminar", "is", "in", "Tuesday."], 3, "on"),
  make.match("en:table-scan", h("Une cada expresión de horario con su sentido.", "Match each timetable phrase with its meaning."), [["every 20 min", "cada 20 minutos"], ["online", "en línea"], ["closed", "cerrado"]]),
  make.choice("en:table-scan", h("¿Cuánto paga un estudiante por el curso A1?", "How much does a student pay for A1?"), [
    ["€96", h("120 menos el 20 %: 96.", "120 minus 20%: 96.")],
    ["€120", h("Es el precio sin descuento.", "That is the price without the discount.")],
    ["€100", h("El 20 % de 120 son 24, no 20.", "20% of 120 is 24, not 20.")],
  ], 0, { passage: "Course fees: Korean A1 €120 (8 weeks). Korean A2 €150 (10 weeks). Students get 20% off." }),
]);
