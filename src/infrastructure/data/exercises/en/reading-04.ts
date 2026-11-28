import { h, stageExercises } from "../build";

const mentoring = "Peer mentoring can reduce the uncertainty new international students feel. Mentors answer practical questions, model campus routines and introduce useful contacts.";
const voice = "Many students now record short voice notes instead of writing long messages. Voice notes are faster to make and show tone more clearly. However, they are harder to search later.";
const exchange = "Two partner universities have agreed to make student exchange easier. The agreement simplifies the paperwork and recognises credits in both programmes.";

export default stageExercises({
  language: "en", skill: "reading", stageId: "en-reading-04", level: 1,
  concepts: {
    "en:main-idea": {
      q: h("¿Qué frase resume todo el párrafo, sin quedarse en un detalle ni ir más allá?", "Which sentence sums up the whole paragraph, without stopping at a detail or going beyond it?"),
      x: h("La idea principal cubre todo el texto: ni un detalle suelto ni una conclusión que el texto no dice. Suele estar en la primera frase.", "The main idea covers the whole text: not a single detail, and not a conclusion the text never states. It is often the first sentence."),
    },
    "en:supporting-detail": {
      q: h("¿Esa información explica o demuestra la idea principal, o solo la repite?", "Does that information explain or prove the main idea, or only repeat it?"),
      x: h("Un detalle de apoyo aporta un ejemplo, un dato o una razón; repetir la idea con otras palabras no la apoya. «However» introduce un contraste, como un inconveniente.", "A supporting detail adds an example, a fact or a reason; restating the idea does not support it. 'However' introduces a contrast, such as a drawback."),
    },
    "en:paraphrase": {
      q: h("¿Puedes decir lo mismo con otras palabras sin cambiar el sentido?", "Can you say the same in other words without changing the meaning?"),
      x: h("Parafrasear es cambiar palabras y estructura y mantener el significado: «reduce» → «lower»; «answer questions» → «help with questions». Cuida la concordancia: voice notes are.", "Paraphrasing changes words and structure but keeps the meaning: 'reduce' → 'lower'; 'answer questions' → 'help with questions'. Keep agreement: voice notes are."),
    },
  },
}, (make) => [
  make.choice("en:main-idea", h("¿De qué trata sobre todo el párrafo?", "What is the paragraph mainly about?"), [
    ["How peer mentoring supports new international students", h("Cubre la idea y los tres ejemplos.", "It covers the idea and the three examples.")],
    ["How much mentors are paid", h("El texto no habla de dinero.", "The text says nothing about money.")],
    ["Campus routines in general", h("Las rutinas son solo un ejemplo.", "Routines are only one example.")],
  ], 0, { passage: mentoring }),
  make.choice("en:supporting-detail", h("¿Qué detalle apoya la idea principal?", "Which detail supports the main idea?"), [
    ["Mentors introduce useful contacts", h("Es un ejemplo concreto de apoyo.", "It is a concrete example of support.")],
    ["International students are new", h("Repite el contexto; no demuestra nada.", "It repeats the context; it proves nothing.")],
    ["Mentoring is being reduced", h("Lo que se reduce es la incertidumbre.", "What is reduced is the uncertainty.")],
  ], 0, { passage: mentoring }),
  make.choice("en:main-idea", h("¿Cuál es la idea principal?", "What is the main idea?"), [
    ["Voice notes have advantages and one drawback", h("Recoge las ventajas y el «however».", "It covers the advantages and the 'however'.")],
    ["Voice notes are impossible to search", h("Exagera: dice «harder», no «impossible».", "It exaggerates: the text says 'harder', not 'impossible'.")],
    ["Students should stop writing messages", h("El texto no da ningún consejo.", "The text gives no advice.")],
  ], 0, { passage: voice }),
  make.choice("en:supporting-detail", h("¿Qué palabra introduce el inconveniente?", "Which word introduces the drawback?"), [
    ["However", h("Marca el contraste con las ventajas.", "It marks the contrast with the advantages.")],
    ["Instead", h("Indica sustitución: notas en lugar de mensajes.", "It shows replacement: notes instead of messages.")],
    ["Faster", h("Es una ventaja, no un inconveniente.", "It is an advantage, not a drawback.")],
  ], 0, { passage: voice }),
  make.choice("en:main-idea", h("¿Qué resume mejor el texto?", "What best sums up the text?"), [
    ["An agreement makes student exchange easier", h("Es la primera frase, que el resto apoya.", "It is the first sentence, which the rest supports.")],
    ["Exchange rules are getting stricter", h("Es lo contrario: más fácil.", "It is the opposite: easier.")],
    ["Credits are not recognised", h("El acuerdo sí reconoce los créditos.", "The agreement does recognise credits.")],
  ], 0, { passage: exchange }),
  make.cloze("en:paraphrase", "Mentoring can ___ uncertainty.", ["reduce", "lower", "decrease"], { prompt: h("Completa con un verbo que signifique «disminuir».", "Fill in a verb that means 'make smaller'.") }),
  make.transform("en:paraphrase", h("Dilo con otras palabras, empezando por «Mentors help…».", "Say it in other words, starting with 'Mentors help…'."), "Mentors answer practical questions.", ["Mentors help by answering practical questions", "Mentors help students with practical questions", "Mentors help new students with practical questions", "Mentors help with practical questions"]),
  make.order("en:main-idea", ["Peer", "mentoring", "supports", "new", "students"]),
  make.translate("en:main-idea", "La idea principal es que las notas de voz son rápidas.", ["The main idea is that voice notes are fast", "The main idea is that voice notes are quick", "The main idea is that voice notes are faster"]),
  make.spot("en:paraphrase", ["Voice", "notes", "is", "faster", "to", "make."], 2, "are"),
  make.match("en:supporting-detail", h("Une cada término con su traducción.", "Match each term with its translation."), [["main idea", "idea principal"], ["supporting detail", "detalle de apoyo"], ["drawback", "inconveniente"]]),
  make.choice("en:main-idea", h("¿Cuál es la frase temática del texto?", "Which is the topic sentence?"), [
    ["The first one: it states the agreement", h("Anuncia la idea que la segunda detalla.", "It states the idea the second one details.")],
    ["The second one: it lists the details", h("Los detalles apoyan; no resumen.", "Details support; they do not sum up.")],
    ["Neither: there is no main idea", h("El texto tiene una idea clara.", "The text has a clear idea.")],
  ], 0, { passage: exchange }),
]);
