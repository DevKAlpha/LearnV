import { h, stageExercises } from "../build";

export default stageExercises({
  language: "en", skill: "vocabulary", stageId: "en-vocabulary-04", level: 1,
  concepts: {
    "en:phrasal-schedule": {
      q: h("¿El plan se retrasa, se adelanta o ya no va a ocurrir?", "Is the plan delayed, moved earlier, or not happening at all?"),
      x: h("Put off = aplazar; call off = cancelar; bring forward = adelantar. La partícula cambia el sentido: «off» no siempre es cancelar.", "Put off = postpone; call off = cancel; bring forward = make earlier. The particle changes the meaning: 'off' does not always mean cancel."),
    },
    "en:phrasal-info": {
      q: h("¿Buscas un dato, lo descubres o completas un documento?", "Are you searching for a fact, discovering it, or completing a document?"),
      x: h("Find out = averiguar; look up = buscar (en un diccionario o en línea); fill in o fill out = rellenar un formulario.", "Find out = discover; look up = search (in a dictionary or online); fill in or fill out = complete a form."),
    },
    "en:phrasal-separable": {
      q: h("Si el objeto es un pronombre (it, them), ¿dónde va respecto a la partícula?", "If the object is a pronoun (it, them), where does it go in relation to the particle?"),
      x: h("Con verbos separables el pronombre va en medio: fill it in, call it off, look it up. Con un nombre valen las dos formas: fill in the form / fill the form in.", "With separable verbs the pronoun goes in the middle: fill it in, call it off, look it up. With a noun both orders work: fill in the form / fill the form in."),
    },
  },
}, (make) => [
  make.cloze("en:phrasal-schedule", "The meeting was ___ until Friday because two reviewers were absent.", ["put off", "postponed"], {
    diagnoses: [{ when: ["called off"], why: h("Si sigue «until Friday», ¿la reunión se cancela o se aplaza?", "If it continues 'until Friday', is the meeting cancelled or postponed?") }],
  }),
  make.cloze("en:phrasal-schedule", "The concert was ___ because of the storm; it will not take place.", ["called off", "cancelled", "canceled"], {
    diagnoses: [{ when: ["put off"], why: h("Si no va a celebrarse, ¿se aplaza o se cancela?", "If it will not take place, is it postponed or cancelled?") }],
  }),
  make.cloze("en:phrasal-info", "Please ___ the form before the interview.", ["fill in", "fill out", "complete"]),
  make.cloze("en:phrasal-info", "I need to ___ when the deadline is.", ["find out", "check"], {
    diagnoses: [{ when: ["look for"], why: h("¿Buscas un objeto o averiguas un dato?", "Are you looking for an object, or discovering a fact?") }],
  }),
  make.cloze("en:phrasal-info", "Look the word ___ in a dictionary.", "up"),
  make.choice("en:phrasal-schedule", h("¿Qué significa «bring forward a meeting»?", "What does 'bring forward a meeting' mean?"), [
    ["Make it earlier", h("Forward = hacia delante en el calendario.", "Forward = earlier in the calendar.")],
    ["Make it later", h("Eso sería «put off».", "That would be 'put off'.")],
    ["Cancel it", h("Eso sería «call off».", "That would be 'call off'.")],
  ], 0),
  make.choice("en:phrasal-separable", h("¿Qué frase es correcta?", "Which sentence is correct?"), [
    ["Fill it in, please.", h("El pronombre va entre el verbo y la partícula.", "The pronoun goes between verb and particle.")],
    ["Fill in it, please.", h("Con un pronombre no se separa así.", "A pronoun cannot follow the particle.")],
    ["Fill it, please.", h("Falta la partícula «in».", "The particle 'in' is missing.")],
  ], 0),
  make.match("en:phrasal-schedule", h("Une cada verbo con su significado.", "Match each verb with its meaning."), [["put off", "aplazar"], ["call off", "cancelar"], ["find out", "averiguar"]]),
  make.transform("en:phrasal-schedule", h("Cambia «postponed» por un phrasal verb.", "Replace 'postponed' with a phrasal verb."), "They postponed the trip.", ["They put off the trip", "They put the trip off"]),
  make.spot("en:phrasal-schedule", ["They", "put", "of", "the", "meeting."], 2, "off"),
  make.translate("en:phrasal-info", "Tenemos que averiguar la fecha.", ["We have to find out the date", "We need to find out the date", "We must find out the date", "We have to find the date out", "We need to find the date out"]),
  make.order("en:phrasal-separable", ["They", "called", "off", "the", "concert"], { alternatives: [["They", "called", "the", "concert", "off"]] }),
]);
