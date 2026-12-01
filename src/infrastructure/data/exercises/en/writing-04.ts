import { h, stageExercises } from "../build";

export default stageExercises({
  language: "en", skill: "writing", stageId: "en-writing-04", level: 1,
  task: { chunks: ["whereas", "in terms of"] },
  concepts: {
    "en:whereas": {
      q: h("¿Las dos partes describen dos opciones distintas a la vez?", "Do the two parts describe two different options side by side?"),
      x: h("«Whereas» y «while» contrastan dos cosas en una misma frase, con coma delante: «A is flexible, whereas B offers more interaction».", "'Whereas' and 'while' contrast two things in one sentence, with a comma before them: 'A is flexible, whereas B offers more interaction'."),
    },
    "en:comparatives": {
      q: h("¿El adjetivo es corto (una sílaba) o largo? ¿Con qué palabra introduces el segundo término?", "Is the adjective short (one syllable) or long? Which word introduces the second item?"),
      x: h("Adjetivos cortos: -er (closer, stronger, cheaper). Largos: more + adjetivo (more expensive). El segundo término va con «than», nunca con «that».", "Short adjectives take -er (closer, stronger, cheaper). Long ones take more (more expensive). The second item comes after 'than', never 'that'."),
    },
    "en:criteria": {
      q: h("¿Desde qué punto de vista comparas: coste, tiempo, calidad…?", "From which point of view are you comparing: cost, time, quality…?"),
      x: h("«In terms of» + nombre fija el criterio: «In terms of cost, …». Una buena comparación nombra el criterio en vez de decir solo que las dos opciones están bien.", "'In terms of' + noun sets the criterion: 'In terms of cost, …'. A good comparison names its criterion instead of saying both options are fine."),
    },
    "en:both-neither": {
      q: h("¿Hablas de las dos opciones juntas (plural) o de que no vale ninguna?", "Do you mean the two options together (plural), or not one of them?"),
      x: h("«Both» + plural + verbo en plural: both options are. «Neither» + singular = ninguna de las dos: neither option is. «Either» = cualquiera de las dos.", "'Both' + plural noun + plural verb: both options are. 'Neither' + singular = not one of the two: neither option is. 'Either' = one or the other."),
    },
  },
}, (make) => [
  make.cloze("en:whereas", "Online courses are flexible, ___ face-to-face courses offer more interaction.", ["whereas", "while", "but"]),
  make.cloze("en:comparatives", "Business is ___ (close) to my experience than medicine.", "closer", {
    diagnoses: [{ when: ["more close"], why: h("¿«Close» es un adjetivo corto, de una sílaba?", "Is 'close' a short, one-syllable adjective?") }],
  }),
  make.cloze("en:comparatives", "Health informatics would require ___ (strong) scientific preparation than business.", "stronger", {
    diagnoses: [{ when: ["more strong"], why: h("¿Cómo forman el comparativo los adjetivos de una sílaba?", "How do one-syllable adjectives form the comparative?") }],
  }),
  make.cloze("en:criteria", "___ terms of cost, both options are similar.", "in"),
  make.choice("en:criteria", h("¿Qué frase compara con un criterio claro?", "Which sentence compares using a clear criterion?"), [
    ["In terms of cost, online courses are cheaper.", h("Nombra el criterio (el coste) y compara.", "It names the criterion (cost) and compares.")],
    ["Both courses are good, so choosing is difficult.", h("No hay criterio: solo dice que las dos están bien.", "No criterion: it only says both are good.")],
    ["I like online courses more.", h("Es una preferencia sin razón.", "It is a preference with no reason.")],
  ], 0),
  make.transform("en:whereas", h("Une las dos frases con «whereas».", "Join the two sentences with 'whereas'."), "Seoul is expensive. Busan is cheaper.", ["Seoul is expensive, whereas Busan is cheaper", "Whereas Seoul is expensive, Busan is cheaper"]),
  make.spot("en:comparatives", ["This", "course", "is", "cheaper", "that", "the", "other", "one."], 4, "than"),
  make.spot("en:both-neither", ["Both", "options", "is", "useful."], 2, "are"),
  make.choice("en:both-neither", h("¿Qué frase significa «Ninguna de las dos opciones es barata»?", "Which sentence means that not one of the two options is cheap?"), [
    ["Neither option is cheap.", h("«Neither» + singular = ninguna de las dos.", "'Neither' + singular = not one of the two.")],
    ["Both options are not cheap.", h("Es ambigua y poco natural; se prefiere «neither».", "It is ambiguous and unnatural; 'neither' is preferred.")],
    ["Either option is cheap.", h("«Either» significa que cualquiera de las dos lo es.", "'Either' means one or the other is.")],
  ], 0),
  make.order("en:whereas", ["Seoul", "is", "busy,", "whereas", "Jeju", "is", "quiet"]),
  make.translate("en:comparatives", "Esta universidad es más grande que la mía.", ["This university is bigger than mine", "This university is larger than mine", "This university is bigger than my university", "This university is larger than my university"], {
    diagnoses: [{ includes: "more big", why: h("¿«Big» es un adjetivo corto?", "Is 'big' a short adjective?") }, { includes: "that mine", why: h("¿Qué palabra introduce el segundo término de una comparación?", "Which word introduces the second item of a comparison?") }],
  }),
  make.transform("en:criteria", h("Reescribe la frase empezando por «In terms of».", "Rewrite the sentence starting with 'In terms of'."), "Online courses are cheaper when we look at cost.", "In terms of cost, online courses are cheaper"),
]);
