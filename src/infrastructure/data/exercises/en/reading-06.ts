import { h, stageExercises } from "../build";

const sandwiches = "The café sold out of sandwiches by 11:00 on three days this week. On those days, a large class finished at 10:30 nearby.";
const club = "Attendance at the Korean club rose after it moved to Thursdays. The club also started offering free snacks the same month.";

export default stageExercises({
  language: "en", skill: "reading", stageId: "en-reading-06", level: 2,
  concepts: {
    "en:inference": {
      q: h("¿Qué conclusión se apoya en los datos sin afirmar más de lo que dicen?", "Which conclusion is supported by the data without claiming more than it says?"),
      x: h("Inferir es sacar una conclusión razonable de los datos. Si una opción dice «definitely» o generaliza a «every day», va más allá de la evidencia.", "Inferring means drawing a reasonable conclusion from the data. An option with 'definitely' or 'every day' goes beyond the evidence."),
    },
    "en:hedging": {
      q: h("¿El dato demuestra algo con seguridad o solo lo hace probable?", "Does the data prove something for sure, or only make it probable?"),
      x: h("Lenguaje prudente: may, might, likely, suggests, indicates. Tras un modal va el verbo base («may explain»; en pasado, «may have caused»). «Proves» es demasiado fuerte para un solo dato.", "Cautious language: may, might, likely, suggests, indicates. A modal takes the base verb ('may explain'; for the past, 'may have caused'). 'Proves' is too strong for one figure."),
    },
    "en:evidence-limits": {
      q: h("¿Hay otra causa posible que los datos no permitan descartar?", "Is there another possible cause the data cannot rule out?"),
      x: h("Si dos cambios ocurren a la vez, los datos no muestran cuál produjo el efecto. Para saberlo haría falta comparar periodos con un solo cambio.", "When two changes happen together, the data cannot show which one caused the effect. You would need to compare periods with only one change."),
    },
  },
}, (make) => [
  make.choice("en:inference", h("¿Qué se puede inferir razonablemente?", "What can reasonably be inferred?"), [
    ["Competition and processing pressure may increase", h("Más solicitudes y casi las mismas plazas: prudente y apoyado.", "More applications, nearly the same places: cautious and supported.")],
    ["Every applicant will be rejected", h("Exagera: hay plazas nuevas.", "It exaggerates: there are new places.")],
    ["The programme is getting smaller", h("Añade cinco plazas: crece un poco.", "It adds five places: it grows slightly.")],
  ], 0, { passage: "Applications rose by 30%, but the programme added only five places. Staff expect interviews to take longer than last year." }),
  make.choice("en:inference", h("¿Qué conclusión es razonable?", "Which conclusion is reasonable?"), [
    ["The class may explain the early sell-outs", h("Coinciden los días: «may» lo deja abierto.", "The days match: 'may' keeps it open.")],
    ["The class definitely caused it", h("Tres días no lo demuestran.", "Three days do not prove it.")],
    ["The café makes too few sandwiches every day", h("Solo pasó tres días, no todos.", "It happened on three days, not every day.")],
  ], 0, { passage: sandwiches }),
  make.choice("en:evidence-limits", h("¿Qué podemos concluir sobre la asistencia?", "What can we conclude about attendance?"), [
    ["We cannot tell which change raised it", h("Hubo dos cambios el mismo mes.", "There were two changes in the same month.")],
    ["Thursdays are better for clubs", h("No se puede separar del efecto de la comida.", "It cannot be separated from the snacks.")],
    ["The snacks caused the rise", h("Tampoco se puede separar del cambio de día.", "It cannot be separated from the day change either.")],
  ], 0, { passage: club }),
  make.cloze("en:hedging", "The data ___ that students prefer online forms.", ["suggests", "suggest", "indicates", "indicate"], {
    diagnoses: [{ when: ["proves", "prove"], why: h("¿Un solo conjunto de datos lo demuestra o solo lo sugiere?", "Does one data set prove it, or only suggest it?") }],
  }),
  make.cloze("en:hedging", "Interviews ___ take longer this year.", ["may", "might", "could", "will probably"], {
    diagnoses: [{ when: ["will"], why: h("¿Es seguro o solo previsible?", "Is it certain, or only expected?") }],
  }),
  make.transform("en:hedging", h("Hazla prudente con «may».", "Make it cautious with 'may'."), "The new schedule caused the rise.", "The new schedule may have caused the rise", {
    diagnoses: [{ includes: "may caused", why: h("¿Qué forma lleva un verbo en pasado después de «may»?", "Which form does a past verb take after 'may'?") }],
  }),
  make.choice("en:inference", h("¿Qué conclusión es demasiado fuerte?", "Which conclusion is too strong?"), [
    ["The class definitely caused the sell-outs", h("Correcto: «definitely» no se apoya en tres días.", "Right: 'definitely' is not supported by three days.")],
    ["The class may have played a part", h("Es prudente: está apoyada.", "It is cautious: it is supported.")],
    ["The sell-outs happened on three days", h("Es un hecho del texto.", "It is a fact from the text.")],
  ], 0, { passage: sandwiches }),
  make.order("en:hedging", ["The", "results", "suggest", "a", "small", "change"]),
  make.translate("en:hedging", "Es probable que la demanda aumente.", ["Demand is likely to increase", "Demand is likely to rise", "Demand will probably increase", "Demand will probably rise", "It is likely that demand will increase", "It is likely that demand will rise"]),
  make.spot("en:hedging", ["This", "may", "explains", "the", "increase."], 2, "explain"),
  make.match("en:hedging", h("Une cada verbo con su fuerza.", "Match each verb with its strength."), [["may", "puede que"], ["suggests", "sugiere"], ["proves", "demuestra"]]),
  make.choice("en:evidence-limits", h("¿Qué dato ayudaría a saber qué cambio subió la asistencia?", "What extra information would show which change raised attendance?"), [
    ["Attendance in weeks without snacks", h("Separa el efecto del día y el de la comida.", "It separates the effect of the day from the snacks.")],
    ["The colour of the club's logo", h("No tiene relación con la asistencia.", "It has nothing to do with attendance.")],
    ["The number of Thursdays in a year", h("No compara las dos causas.", "It does not compare the two causes.")],
  ], 0, { passage: club }),
]);
