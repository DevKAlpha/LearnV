import { h, stageExercises } from "../build";

const rain = "수진 씨, 오늘 비가 많이 와서 공원 대신 지하철역 2번 출구에서 만나요. 저는 여섯 시에 도착해요.";
const late = "민호 씨, 미안해요. 회의가 늦게 끝나서 7시 30분에 갈 수 있어요. 먼저 식당에 들어가 있으세요.";

export default stageExercises({
  language: "ko", skill: "reading", stageId: "ko-reading-02", level: 1,
  concepts: {
    "ko:time-place-detail": {
      q: h("¿Qué palabra de hora o de lugar aparece justo antes del verbo?"),
      x: h("Los datos de una cita van con 에 (hora: 여섯 시에) y 에서 (lugar de la acción: 출구에서). Busca el número y su contador: 2번 출구, 501호."),
    },
    "ko:message-change": {
      q: h("¿Qué se cambia en el mensaje y qué lo sustituye?"),
      x: h("A 대신 B = B en lugar de A (공원 대신 역). A가 아니라 B = no A, sino B. 먼저 = primero; 꼭 = sin falta."),
    },
    "ko:reason-aseo": {
      q: h("¿Qué parte da la razón del cambio y cómo se une a la siguiente?"),
      x: h("Raíz + 아서/어서 da la razón: 와서, 끝나서. El pasado no va delante de -아서 («끝났어서» es incorrecto): el tiempo lo marca el verbo final."),
    },
  },
}, (make) => [
  make.choice("ko:time-place-detail", h("¿Dónde se van a ver?"), [
    ["지하철역 2번 출구", h("«2번 출구에서 만나요».")],
    ["공원", h("Era el lugar de antes: 공원 대신.")],
    ["수진 씨 집", h("No se menciona ninguna casa.")],
  ], 0, { passage: rain }),
  make.choice("ko:reason-aseo", h("¿Por qué cambian de lugar?"), [
    ["비가 많이 와서", h("La razón va con -아서: 와서.")],
    ["공원이 멀어서", h("No se dice que esté lejos.")],
    ["시간이 없어서", h("No habla de falta de tiempo.")],
  ], 0, { passage: rain }),
  make.choice("ko:time-place-detail", h("¿A qué hora puede llegar?"), [
    ["7시 30분", h("«7시 30분에 갈 수 있어요».")],
    ["7시", h("Faltan los 30 minutos.")],
    ["6시 30분", h("La hora es más tarde.")],
  ], 0, { passage: late }),
  make.choice("ko:message-change", h("¿Qué debe hacer Minho?"), [
    ["먼저 식당에 들어가 있어요", h("«먼저 식당에 들어가 있으세요».")],
    ["집에 가요", h("No le pide que se vaya.")],
    ["회의에 가요", h("Quien está en la reunión es el otro.")],
  ], 0, { passage: late }),
  make.choice("ko:message-change", h("¿Dónde es la clase de mañana?"), [
    ["5층 501호", h("«3층이 아니라 5층 501호».")],
    ["3층", h("아니라: no en el tercero.")],
    ["1층", h("No se menciona.")],
  ], 0, { passage: "내일 수업은 3층이 아니라 5층 501호에서 해요. 교과서를 꼭 가져오세요." }),
  make.cloze("ko:reason-aseo", "비가 많이 ___ 공원 대신 역에서 만나요.", "와서", { prompt: h("Completa con 오다 en la forma -아서/어서.") }),
  make.cloze("ko:message-change", "공원 ___ 지하철역에서 만나요.", ["대신", "대신에"]),
  make.transform("ko:reason-aseo", h("Une las dos frases con -아서/어서."), "회의가 늦게 끝났어요. 늦어요.", "회의가 늦게 끝나서 늦어요", {
    diagnoses: [{ includes: "끝났어서", why: h("¿El pasado puede ir delante de -아서?") }],
  }),
  make.order("ko:time-place-detail", ["저는", "여섯", "시에", "도착해요"]),
  make.match("ko:message-change", h("Une cada palabra con su significado."), [["대신", "en lugar de"], ["먼저", "primero"], ["꼭", "sin falta"]]),
  make.spot("ko:reason-aseo", ["회의가", "늦게", "끝났어서", "7시에", "가요."], 2, "끝나서"),
  make.translate("ko:message-change", "En lugar del parque, nos vemos en la estación.", ["공원 대신 역에서 만나요", "공원 대신에 역에서 만나요", "공원 대신 지하철역에서 만나요"]),
]);
