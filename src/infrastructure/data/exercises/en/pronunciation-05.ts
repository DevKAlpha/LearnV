import { h, stageExercises } from "../build";

export default stageExercises({
  language: "en", skill: "pronunciation", stageId: "en-pronunciation-05", level: 2,
  concepts: {
    "en:falling-tone": {
      q: h("Al final de la frase, ¿la voz sube o baja?", "At the end of the sentence, does the voice go up or down?"),
      x: h("Las afirmaciones terminan con tono descendente: indica seguridad y que has terminado tu idea. Subir al final suena a duda o a pregunta.", "Statements end with a falling tone: it signals confidence and that your point is complete. Rising at the end sounds unsure or like a question."),
    },
    "en:question-tone": {
      q: h("¿Es una pregunta de sí o no, o empieza con where, what o why?", "Is it a yes/no question, or does it start with where, what or why?"),
      x: h("Preguntas de sí o no: el tono sube al final («Are you a student?»). Preguntas con wh- (where, why): el tono suele bajar, como en una afirmación.", "Yes/no questions rise at the end ('Are you a student?'). Wh- questions (where, why) usually fall, like a statement."),
    },
    "en:s-cluster": {
      q: h("¿Oíste una vocal antes de la «s», o la palabra empezó directamente con «s» y consonante?", "Did you hear a vowel before the 's', or did the word start straight away with 's' and a consonant?"),
      x: h("En español ninguna palabra empieza por «s» + consonante, así que se añade una «e»: «espain». En inglés se empieza directamente: Spain, study, state. «Esteem» y «estate» sí llevan esa «e».", "No Spanish word starts with 's' + consonant, so speakers add an 'e': 'espain'. English starts directly: Spain, study, state. 'Esteem' and 'estate' really do have that 'e'."),
    },
  },
}, (make) => [
  make.pair("en:s-cluster", ["steam", "esteem"], 0),
  make.pair("en:s-cluster", ["state", "estate"], 1),
  make.listen("en:question-tone", "Are you a student?", h("¿El tono sube o baja al final?", "Does the tone rise or fall at the end?"), [
    ["It rises: a yes/no question", h("Las preguntas de sí o no suben.", "Yes/no questions rise.")],
    ["It falls: a statement", h("Tiene forma de pregunta: «Are you…?».", "It is a question: 'Are you…?'.")],
    ["It stays flat", h("En inglés el final casi nunca es plano.", "English endings are rarely flat.")],
  ], 0),
  make.listen("en:falling-tone", "Korea offers the context my research needs.", h("¿Cómo termina el tono?", "How does the tone end?"), [
    ["It falls: a confident statement", h("Afirmación terminada: tono descendente.", "A finished statement: falling tone.")],
    ["It rises: a question", h("No es una pregunta.", "It is not a question.")],
    ["It rises: the speaker is unsure", h("Bajar al final transmite seguridad.", "Falling at the end sounds confident.")],
  ], 0),
  make.listen("en:question-tone", "Where do you want to study?", h("¿Cómo termina el tono de esta pregunta?", "How does the tone of this question end?"), [
    ["It falls: a wh- question", h("Las preguntas con wh- suelen bajar.", "Wh- questions usually fall.")],
    ["It rises like a yes/no question", h("Empieza con «where»: no se responde con sí o no.", "It starts with 'where': it is not answered with yes or no.")],
    ["It stays flat", h("Un final plano suena aburrido o inacabado.", "A flat ending sounds bored or unfinished.")],
  ], 0),
  make.choice("en:falling-tone", h("¿Por qué un tono que baja al final de una respuesta suena seguro?", "Why does a falling tone at the end of an answer sound confident?"), [
    ["It signals that you have finished your point", h("Cierra la idea sin pedir aprobación.", "It closes the idea without asking for approval.")],
    ["It shows you are asking for help", h("Eso lo haría un tono que sube.", "A rising tone would do that.")],
    ["It makes the answer longer", h("El tono no cambia la duración.", "Tone does not change length.")],
  ], 0),
  make.choice("en:s-cluster", h("¿Cómo se pronuncia bien «study»?", "How do you say 'study' correctly?"), [
    ["Start directly with 'st'", h("Sin vocal delante: /ˈstʌdi/.", "No vowel before it: /ˈstʌdi/.")],
    ["Add a short 'e' before 'st'", h("Es la costumbre del español: «estudy».", "That is the Spanish habit: 'estudy'.")],
    ["Put a vowel between 's' and 't'", h("Rompería el grupo «st».", "It would break the 'st' cluster.")],
  ], 0),
  make.dictation("en:falling-tone", "That is why the programme fits my goals.", ["That is why the programme fits my goals", "That's why the programme fits my goals", "That is why the program fits my goals", "That's why the program fits my goals"]),
  make.dictation("en:s-cluster", "I studied in Spain and Scotland.", ["I studied in Spain and Scotland", "i studied in spain and scotland"]),
  make.shadow("en:falling-tone", "Korea offers the regional context my academic question requires."),
  make.shadow("en:question-tone", "Could you repeat the question, please?"),
  make.order("en:falling-tone", ["That", "is", "why", "I", "chose", "this", "programme"]),
]);
