import { h, stageExercises } from "../build";

export default stageExercises({
  language: "en", skill: "grammar", stageId: "en-grammar-01", level: 1,
  task: { chunks: ["usually", "today"] },
  concepts: {
    "en:simple-vs-continuous": {
      q: h("¿La frase habla de algo habitual o de algo que pasa justo ahora?", "Is the sentence about something habitual, or something happening right now?"),
      x: h("Presente simple para rutinas y hechos (usually, every Tuesday, normally); presente continuo (am/is/are + -ing) para lo que pasa ahora o es temporal (today, now, at the moment).", "Present simple for routines and facts (usually, every Tuesday, normally); present continuous (am/is/are + -ing) for what is happening now or temporarily (today, now, at the moment)."),
    },
    "en:third-person-s": {
      q: h("¿El sujeto es he, she o it? ¿Qué le pasa entonces al verbo en presente?", "Is the subject he, she or it? What happens to the verb in the present then?"),
      x: h("En presente simple, con he/she/it el verbo lleva -s: works, goes, studies (consonante + y → -ies). Con I/you/we/they, no.", "In the present simple, he/she/it takes -s: works, goes, studies (consonant + y → -ies). I/you/we/they do not."),
    },
    "en:stative-verbs": {
      q: h("¿El verbo describe una acción o un estado, como entender o querer?", "Does the verb describe an action, or a state such as understanding or wanting?"),
      x: h("Los verbos de estado (know, need, like, want, believe) casi nunca van en continuo: «I need a laptop», no «I am needing».", "State verbs (know, need, like, want, believe) are almost never continuous: 'I need a laptop', not 'I am needing'."),
    },
  },
}, (make) => [
  make.cloze("en:simple-vs-continuous", "Maya normally studies in the library, but today she ___ (study) from home.", ["is studying", "'s studying"], {
    diagnoses: [{ when: ["studies"], why: h("«Today» frente a «normally»: ¿rutina o algo temporal?", "'Today' against 'normally': routine or something temporary?") }],
  }),
  make.cloze("en:simple-vs-continuous", "I ___ (go) to the gym every Tuesday.", "go", {
    diagnoses: [{ when: ["am going", "'m going"], why: h("«Every Tuesday» describe una rutina o algo de ahora?", "Does 'every Tuesday' describe a routine or something happening now?") }],
  }),
  make.cloze("en:stative-verbs", "I ___ (know) the answer.", "know", {
    diagnoses: [{ when: ["am knowing", "'m knowing"], why: h("¿Saber es una acción en curso o un estado?", "Is knowing an action in progress or a state?") }],
  }),
  make.cloze("en:third-person-s", "He ___ (work) in a bank.", "works", {
    diagnoses: [{ when: ["work"], why: h("¿Qué necesita el verbo con «he» en presente simple?", "What does the verb need with 'he' in the present simple?") }],
  }),
  make.choice("en:simple-vs-continuous", h("¿Qué frase describe una rutina?", "Which sentence describes a routine?"), [
    ["She usually takes the bus.", h("«Usually» + presente simple: costumbre.", "'Usually' + present simple: a habit.")],
    ["She is taking the bus right now.", h("Es lo que pasa ahora, no una rutina.", "It is what happens now, not a routine.")],
    ["She took the bus yesterday.", h("Es un hecho pasado concreto.", "It is one past event.")],
  ], 0),
  make.choice("en:stative-verbs", h("¿Qué frase es correcta?", "Which sentence is correct?"), [
    ["I need a new laptop.", h("«Need» es un verbo de estado: presente simple.", "'Need' is a state verb: present simple.")],
    ["I am needing a new laptop.", h("Los verbos de estado no suelen ir en continuo.", "State verbs are rarely continuous.")],
    ["I needing a new laptop.", h("Falta el verbo «am» y sobra -ing.", "There is no 'am', and -ing does not fit.")],
  ], 0),
  make.transform("en:simple-vs-continuous", h("Conviértelo en una acción que ocurre ahora, con «now».", "Change it to an action happening now, with 'now'."), "I read the news.", ["I am reading the news now", "I'm reading the news now", "I am reading the news right now", "I'm reading the news right now"]),
  make.spot("en:third-person-s", ["She", "study", "Korean", "every", "evening."], 1, "studies"),
  make.spot("en:simple-vs-continuous", ["Look!", "It", "rains", "heavily."], 2, "is raining"),
  make.order("en:simple-vs-continuous", ["Today", "she", "is", "working", "from", "home"]),
  make.translate("en:simple-vs-continuous", "Normalmente estudio por la mañana, pero hoy estoy trabajando.", [
    "I normally study in the morning, but today I am working", "I normally study in the morning, but today I'm working",
    "I usually study in the morning, but today I am working", "I usually study in the morning, but today I'm working",
  ]),
  make.match("en:third-person-s", h("Une cada sujeto con la forma correcta del verbo.", "Match each subject with the right verb form."), [["she", "works"], ["they", "work"], ["it", "goes"]]),
]);
