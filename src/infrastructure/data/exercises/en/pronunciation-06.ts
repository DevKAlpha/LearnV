import { h, stageExercises } from "../build";

export default stageExercises({
  language: "en", skill: "pronunciation", stageId: "en-pronunciation-06", level: 2,
  concepts: {
    "en:repair": {
      q: h("¿La frase corrige con calma o llama la atención sobre el error?", "Does the phrase correct calmly, or does it draw attention to the mistake?"),
      x: h("Para corregirte con naturalidad: «Sorry, I mean…», «Let me put that more precisely…», «What I mean is…». Corregirse con calma muestra control, no debilidad.", "To correct yourself naturally: 'Sorry, I mean…', 'Let me put that more precisely…', 'What I mean is…'. Calm self-correction shows control, not weakness."),
    },
    "en:linking": {
      q: h("¿Hubo una pausa entre las dos palabras o sonaron como una sola?", "Was there a pause between the two words, or did they sound like one?"),
      x: h("Si una palabra acaba en consonante y la siguiente empieza por vocal, se enlazan: «put it» → «pu-tit», «an idea» → «a-nidea». Así suena fluido.", "When a word ends in a consonant and the next starts with a vowel, they link: 'put it' → 'pu-tit', 'an idea' → 'a-nidea'. That is what fluency sounds like."),
    },
    "en:fillers": {
      q: h("¿Qué muletilla usaría un hablante nativo mientras piensa?", "Which filler would a native speaker use while thinking?"),
      x: h("«Well», «let me think» o «that's a good question» dan tiempo sin sonar inseguro. Evita alargar «eh» y no metas muletillas en español («pues»).", "'Well', 'let me think' or 'that's a good question' buy time without sounding unsure. Avoid a long 'eh' and Spanish fillers ('pues')."),
    },
  },
}, (make) => [
  make.choice("en:repair", h("¿Qué frase te corrige con calma en una entrevista?", "Which phrase corrects you calmly in an interview?"), [
    ["Let me put that more precisely: …", h("Reformula sin dramatizar.", "It rephrases without drama.")],
    ["Sorry, sorry, I am very bad at this.", h("Llama la atención sobre el error y te resta seguridad.", "It draws attention to the mistake and undermines you.")],
    ["Eh… eh… no, no.", h("Suena a bloqueo, no a corrección.", "It sounds like freezing, not correcting.")],
  ], 0),
  make.choice("en:repair", h("Dijiste «two years» y querías decir «three». ¿Qué dices?", "You said 'two years' but meant 'three'. What do you say?"), [
    ["Sorry, I mean three years.", h("Corto y claro: corrige y sigue.", "Short and clear: correct and move on.")],
    ["No! Three!", h("Demasiado brusco para una entrevista.", "Too abrupt for an interview.")],
    ["Forget it.", h("Deja el error sin corregir.", "It leaves the mistake uncorrected.")],
  ], 0),
  make.cloze("en:repair", "Let me put that more ___.", "precisely", { audio: "Let me put that more precisely." }),
  make.cloze("en:repair", "What I ___ is that the project clarified my interest.", "mean", { audio: "What I mean is that the project clarified my interest." }),
  make.listen("en:linking", "Let me put it another way.", h("¿Cómo se unen «put» e «it»?", "How do 'put' and 'it' join?"), [
    ["They link: 'pu-tit'", h("Consonante + vocal: se enlazan.", "Consonant + vowel: they link.")],
    ["With a pause between them", h("No hay pausa en el habla fluida.", "There is no pause in fluent speech.")],
    ["'It' is silent", h("Se oye, unida a «put».", "You hear it, joined to 'put'.")],
  ], 0),
  make.listen("en:linking", "It was an idea I had in class.", h("¿Cómo suenan «an idea»?", "How does 'an idea' sound?"), [
    ["Linked: 'a-nidea'", h("La /n/ pasa a la vocal siguiente.", "The /n/ moves onto the next vowel.")],
    ["Separated by a pause", h("Una pausa ahí suena entrecortada.", "A pause there sounds choppy.")],
    ["'An' is silent", h("«An» se oye, aunque débil.", "'An' is heard, though weak.")],
  ], 0),
  make.choice("en:fillers", h("¿Qué muletilla suena natural mientras piensas?", "Which filler sounds natural while you think?"), [
    ["Well, let me think…", h("Gana tiempo y suena seguro.", "It buys time and sounds confident.")],
    ["Eeeeh…", h("Un «eh» largo suena a duda.", "A long 'eh' sounds hesitant.")],
    ["Pues…", h("Es una muletilla española.", "It is a Spanish filler.")],
  ], 0),
  make.dictation("en:repair", "What I mean is that the experience clarified my question.", ["What I mean is that the experience clarified my question", "what i mean is that the experience clarified my question"]),
  make.dictation("en:linking", "Let me put it another way.", ["Let me put it another way", "let me put it another way"]),
  make.shadow("en:repair", "Let me put that more precisely: the experience did not create my interest, but it clarified it."),
  make.shadow("en:fillers", "Well, let me think about that for a moment."),
  make.order("en:repair", ["Sorry,", "I", "mean", "three", "years"]),
]);
