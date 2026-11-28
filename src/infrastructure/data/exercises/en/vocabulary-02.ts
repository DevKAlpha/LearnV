import { h, stageExercises } from "../build";

export default stageExercises({
  language: "en", skill: "vocabulary", stageId: "en-vocabulary-02", level: 1,
  concepts: {
    "en:ff-time": {
      q: h("¿Qué querías decir exactamente en español: «en realidad», «actualmente» o «al final»?", "What did you mean exactly: 'in fact', 'at present' or 'in the end'?"),
      x: h("Actually = en realidad. Currently / at the moment = actualmente. Eventually = al final, con el tiempo.", "Actually = in fact. Currently / at the moment = at present. Eventually = in the end, after some time."),
    },
    "en:ff-study": {
      q: h("¿La palabra inglesa significa lo mismo que su parecida en español?", "Does the English word mean the same as the similar Spanish word?"),
      x: h("Career = trayectoria profesional; la carrera universitaria es «degree». Library = biblioteca; la librería es «bookshop». Assist = ayudar; asistir a algo es «attend».", "Career = working life; a university course is a 'degree'. Library = where you borrow books; a shop is a 'bookshop'. Assist = help; to go to an event is 'attend'."),
    },
    "en:ff-mind": {
      q: h("¿Qué sentimiento o idea querías expresar exactamente?", "Which feeling or idea did you want to express exactly?"),
      x: h("Sensible = sensato; «sensible» (que se afecta) es «sensitive». Embarrassed = avergonzado; embarazada es «pregnant». Realise = darse cuenta; realizar es «carry out».", "Sensible = reasonable; easily hurt is 'sensitive'. Embarrassed = feeling awkward; expecting a baby is 'pregnant'. Realise = become aware; to do a project is 'carry out'."),
    },
  },
}, (make) => [
  make.choice("en:ff-time", h("«The library is currently open.» Aquí, «currently» significa…", "'The library is currently open.' Here, 'currently' means…"), [
    ["at the present time", h("Currently = actualmente.", "Currently = now, at present.")],
    ["in fact", h("Eso sería «actually».", "That would be 'actually'.")],
    ["in the end", h("Eso sería «eventually».", "That would be 'eventually'.")],
  ], 0),
  make.choice("en:ff-time", h("«Actually» significa…", "'Actually' means…"), [
    ["in fact", h("Actually = en realidad.", "Actually = in fact.")],
    ["at the moment", h("Es el falso amigo: eso es «currently».", "That is the false friend: it means 'currently'.")],
    ["every day", h("No tiene relación.", "It is unrelated.")],
  ], 0),
  make.cloze("en:ff-study", "I want to ___ the conference in May.", "attend", {
    diagnoses: [{ when: ["assist"], why: h("¿Quieres ayudar en la conferencia o ir a ella?", "Do you want to help at the conference, or go to it?") }],
  }),
  make.cloze("en:ff-study", "You can borrow books from the ___.", "library", {
    diagnoses: [{ when: ["bookshop", "bookstore"], why: h("¿En una tienda se prestan libros?", "Does a shop lend books?") }],
  }),
  make.cloze("en:ff-mind", "He is very ___: he gets upset easily.", "sensitive", {
    diagnoses: [{ when: ["sensible"], why: h("¿«Sensible» en inglés significa que se afecta o que es sensato?", "Does English 'sensible' mean easily hurt, or reasonable?") }],
  }),
  make.choice("en:ff-mind", h("Quieres decir que estás avergonzado. ¿Qué dices?", "You want to say you feel awkward and ashamed. What do you say?"), [
    ["I'm embarrassed.", h("Embarrassed = avergonzado.", "Embarrassed = feeling awkward.")],
    ["I'm pregnant.", h("Pregnant = embarazada: el falso amigo.", "Pregnant = expecting a baby: the false friend.")],
    ["I'm embarrassing.", h("-ing describe lo que causa vergüenza a otros.", "-ing describes what embarrasses others.")],
  ], 0),
  make.match("en:ff-study", h("Une cada palabra inglesa con su significado.", "Match each English word with its meaning."), [["career", "trayectoria profesional"], ["degree", "carrera universitaria"], ["bookshop", "librería"]]),
  make.spot("en:ff-study", ["I", "study", "a", "career", "in", "economics."], 3, "degree"),
  make.transform("en:ff-time", h("Quieres decir «Actualmente la oficina está cerrada». Cambia el falso amigo.", "You mean 'At present the office is closed'. Replace the false friend."), "Eventually, the office is closed.", ["Currently, the office is closed", "At the moment, the office is closed", "At present, the office is closed"]),
  make.translate("en:ff-study", "Fui a la biblioteca a estudiar.", ["I went to the library to study"], {
    diagnoses: [{ includes: "bookshop", why: h("¿En una librería se estudia?", "Do you study in a bookshop?") }],
  }),
  make.cloze("en:ff-mind", "She suddenly ___ that she had the wrong date.", ["realised", "realized"]),
  make.order("en:ff-study", ["I", "attended", "a", "conference", "in", "Seoul"]),
]);
