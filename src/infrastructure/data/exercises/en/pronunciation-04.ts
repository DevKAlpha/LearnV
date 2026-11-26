import { h, stageExercises } from "../build";

export default stageExercises({
  language: "en", skill: "pronunciation", stageId: "en-pronunciation-04", level: 1,
  concepts: {
    "en:final-consonants": {
      q: h("¿Oíste una consonante al final de la palabra?", "Did you hear a consonant at the end of the word?"),
      x: h("En inglés las consonantes finales cambian el significado (play/played, row/road). El español termina casi siempre en vocal y tiende a omitirlas: márcalas, aunque sea suave.", "In English final consonants change the meaning (play/played, row/road). Spanish words mostly end in a vowel, so speakers drop them: mark them, even softly."),
    },
    "en:ed-ending": {
      q: h("¿En qué sonido termina el verbo antes de añadir -ed? ¿Es sordo o sonoro?", "Which sound does the verb end in before -ed? Is it voiced or voiceless?"),
      x: h("-ed suena /ɪd/ (una sílaba más) tras /t/ o /d/: needed, decided. Tras sonidos sordos suena /t/: worked, helped. Tras sonidos sonoros, /d/: improved, played.", "-ed sounds /ɪd/ (an extra syllable) after /t/ or /d/: needed, decided. After voiceless sounds it is /t/: worked, helped. After voiced sounds, /d/: improved, played."),
    },
    "en:s-ending": {
      q: h("¿La palabra termina en un sonido silbante, como el final de «bus» o «change»?", "Does the word end in a hissing sound, like the end of 'bus' or 'change'?"),
      x: h("-s suena /ɪz/ (sílaba extra) tras sonidos silbantes: watches, buses, changes. Tras sordos suena /s/: speaks, helps. Tras sonoros, /z/: plays, skills.", "-s sounds /ɪz/ (an extra syllable) after hissing sounds: watches, buses, changes. After voiceless sounds it is /s/: speaks, helps. After voiced sounds, /z/: plays, skills."),
    },
  },
}, (make) => [
  make.pair("en:final-consonants", ["play", "played"], 1),
  make.pair("en:final-consonants", ["row", "road"], 1),
  make.pair("en:final-consonants", ["tie", "tight"], 0),
  make.pair("en:final-consonants", ["walk", "walked"], 1),
  make.listen("en:ed-ending", "worked", h("¿Cómo suena la terminación -ed?", "How does the -ed ending sound?"), [
    ["Like /t/, with no extra syllable", h("Tras /k/, que es sordo, suena /t/.", "After /k/, which is voiceless, it sounds /t/.")],
    ["Like /ɪd/, an extra syllable", h("Solo se añade sílaba tras /t/ o /d/.", "An extra syllable appears only after /t/ or /d/.")],
    ["Like /d/, with no extra syllable", h("/d/ aparece tras sonidos sonoros.", "/d/ comes after voiced sounds.")],
  ], 0),
  make.listen("en:ed-ending", "needed", h("¿Cómo suena la terminación -ed?", "How does the -ed ending sound?"), [
    ["Like /ɪd/, an extra syllable", h("«Need» termina en /d/: se añade sílaba.", "'Need' ends in /d/: an extra syllable is added.")],
    ["Like /t/, with no extra syllable", h("Tras /d/ no basta con /t/.", "After /d/, /t/ is not enough.")],
    ["Like /d/, with no extra syllable", h("Sin sílaba extra sonaría igual que «need».", "With no extra syllable it would sound like 'need'.")],
  ], 0),
  make.listen("en:s-ending", "watches", h("¿Cómo suena la terminación -es?", "How does the -es ending sound?"), [
    ["Like /ɪz/, an extra syllable", h("«Watch» termina en sonido silbante.", "'Watch' ends in a hissing sound.")],
    ["Like /s/, with no extra syllable", h("Tras sonidos silbantes hace falta la sílaba extra.", "After hissing sounds the extra syllable is needed.")],
    ["Like /z/, with no extra syllable", h("Sin sílaba extra no se distinguiría de «watch».", "Without the extra syllable it would sound like 'watch'.")],
  ], 0),
  make.choice("en:ed-ending", h("¿En qué verbo la terminación -ed añade una sílaba?", "In which verb does -ed add a syllable?"), [
    ["decided", h("«Decide» termina en /d/: de-ci-ded.", "'Decide' ends in /d/: de-ci-ded.")],
    ["developed", h("Termina en /p/: suena /t/, sin sílaba extra.", "It ends in /p/: /t/, no extra syllable.")],
    ["improved", h("Termina en /v/: suena /d/, sin sílaba extra.", "It ends in /v/: /d/, no extra syllable.")],
  ], 0),
  make.dictation("en:ed-ending", "The project helped me develop stronger skills.", ["The project helped me develop stronger skills", "the project helped me develop stronger skills"]),
  make.dictation("en:s-ending", "She speaks three languages.", ["She speaks three languages", "She speaks 3 languages"]),
  make.shadow("en:final-consonants", "The project helped me develop stronger research skills and more precise communication."),
  make.shadow("en:ed-ending", "I organised the event and managed the budget."),
]);
