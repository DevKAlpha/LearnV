import { h, stageExercises } from "../build";

export default stageExercises({
  language: "en", skill: "pronunciation", stageId: "en-pronunciation-02", level: 1,
  concepts: {
    "en:thought-groups": {
      q: h("¿Dónde termina una idea completa y empieza la siguiente?", "Where does one complete idea end and the next begin?"),
      x: h("Agrupa las palabras por sentido y haz la pausa entre grupos, a menudo donde iría una coma: «After comparing the programmes / I selected this course». Una pausa a mitad de grupo rompe el sentido.", "Group words by meaning and pause between groups, often where a comma would go: 'After comparing the programmes / I selected this course'. A pause inside a group breaks the meaning."),
    },
    "en:ae-uh": {
      q: h("¿La boca se abrió mucho, como una «a» tensa, o fue una vocal corta y neutra?", "Did your mouth open wide, like a tense 'a', or was it a short, neutral vowel?"),
      x: h("/æ/ (cat, bag, cap, match) se abre mucho, entre «a» y «e»; /ʌ/ (cut, bug, cup, much) es corta y central, como una «a» relajada.", "/æ/ (cat, bag, cap, match) opens wide, between 'a' and 'e'; /ʌ/ (cut, bug, cup, much) is short and central, like a relaxed 'a'."),
    },
    "en:weak-forms": {
      q: h("¿Esa palabra pequeña suena completa o reducida y rápida?", "Does that small word sound full, or reduced and quick?"),
      x: h("Las palabras gramaticales se reducen al hablar: to → /tə/, and → /ən/, of → /əv/, can → /kən/. Decirlas siempre completas suena robótico.", "Grammar words are reduced in speech: to → /tə/, and → /ən/, of → /əv/, can → /kən/. Saying them in full every time sounds robotic."),
    },
  },
}, (make) => [
  make.pair("en:ae-uh", ["cat", "cut"], 1),
  make.pair("en:ae-uh", ["bag", "bug"], 0),
  make.pair("en:ae-uh", ["cap", "cup"], 1),
  make.pair("en:ae-uh", ["match", "much"], 0),
  make.listen("en:thought-groups", "After comparing the programmes, I selected this course.", h("¿Dónde va la pausa?", "Where does the pause go?"), [
    ["After comparing the programmes / I selected this course", h("La pausa separa las dos ideas, donde va la coma.", "The pause separates the two ideas, at the comma.")],
    ["After comparing / the programmes I selected this course", h("Separa el verbo de su objeto: rompe la idea.", "It splits the verb from its object: it breaks the idea.")],
    ["After / comparing the programmes I selected / this course", h("Demasiadas pausas en mitad de grupos.", "Too many pauses inside groups.")],
  ], 0),
  make.listen("en:weak-forms", "I want to study.", h("¿Cómo suena «to» aquí?", "How does 'to' sound here?"), [
    ["Short and weak, like 'tuh'", h("Forma débil: /tə/.", "Weak form: /tə/.")],
    ["Strong, like 'two'", h("Solo suena fuerte si se enfatiza o va al final.", "It is only strong when stressed or at the end.")],
    ["It is silent", h("Se reduce, pero se oye.", "It is reduced, but you can hear it.")],
  ], 0),
  make.listen("en:weak-forms", "Bread and butter.", h("¿Cómo suena «and»?", "How does 'and' sound?"), [
    ["Reduced, almost just 'n'", h("En expresiones fijas se reduce a /ən/ o /n/.", "In fixed phrases it reduces to /ən/ or /n/.")],
    ["A full 'and' with a clear d", h("La forma completa solo aparece con énfasis.", "The full form only appears with emphasis.")],
    ["Like 'end'", h("La vocal es neutra, no una «e».", "The vowel is neutral, not an 'e'.")],
  ], 0),
  make.order("en:thought-groups", ["After comparing the programmes", "I selected this course", "because it connects trade", "with regional expertise"], {
    prompt: h("Ordena los grupos de sentido de la frase.", "Put the thought groups of the sentence in order."),
  }),
  make.dictation("en:weak-forms", "I can speak a bit of Korean.", ["I can speak a bit of Korean", "i can speak a bit of korean"]),
  make.dictation("en:thought-groups", "Because it connects trade analysis with regional expertise.", ["Because it connects trade analysis with regional expertise", "because it connects trade analysis with regional expertise"]),
  make.shadow("en:thought-groups", "After comparing the programmes, I selected this course."),
  make.shadow("en:weak-forms", "I want to study in a country that values research."),
]);
