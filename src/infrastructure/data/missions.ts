import type { Mission, MissionCheck } from "../../domain/models/missions";
import { h } from "./exercises/build";

/**
 * Real-use missions (Phase 10.6): six per language, all original. Universities and people are
 * fictional. Each model answer passes its own mission's checks (missions.test.ts).
 */
const EN_INFORMAL = ["hey", "hi there", "gonna", "wanna", "kinda", "asap", "thx", "yeah"];
const EN_CLOSINGS = ["Best regards", "Kind regards", "Yours sincerely", "Sincerely", "Best wishes"];
const englishRegister: MissionCheck = { id: "register", avoid: EN_INFORMAL };
const koreanFormal: MissionCheck = { id: "register", require: ["니다"], avoid: ["거든", "했어?", "해?"] };
const koreanPolite: MissionCheck = { id: "register", require: ["요", "니다"] };

export const missions: readonly Mission[] = [
  {
    id: "en-email-professor",
    language: "en",
    kind: "message",
    title: h("Correo a una profesora en Corea", "Email to a professor in Korea"),
    brief: h(
      "Escribe a la profesora Park (Hanbit University) para preguntar si acepta estudiantes de máster GKS en su laboratorio de energías renovables. Preséntate, explica tu interés y haz una pregunta concreta. 60–150 palabras, con al menos dos de: I am writing to, I would like to, Could you, Thank you for.",
      "Write to Professor Park (Hanbit University) to ask whether she accepts GKS master's students in her renewable energy lab. Introduce yourself, explain your interest and ask one specific question. 60–150 words, with at least two of: I am writing to, I would like to, Could you, Thank you for.",
    ),
    checks: [
      { id: "length", min: 60, max: 150, unit: "words" },
      { id: "greeting", any: ["Dear Professor", "Dear Dr"] },
      { id: "closing", any: EN_CLOSINGS },
      { id: "question" },
      { id: "chunks", chunks: ["I am writing to", "I would like to", "Could you", "Thank you for"], min: 2 },
      englishRegister,
    ],
    hints: { question: h("¿Qué necesitas que la profesora te conteste? ¿Lo preguntas de forma directa?", "What do you need the professor to answer? Do you ask it directly?") },
    model: "Dear Professor Park,\n\nI am writing to ask whether you accept GKS master's students in your renewable energy laboratory. I am a final-year chemical engineering student at the University of Valencia, and my thesis compares two types of solar panels in hot climates. I would like to continue this research in Korea, where your work on energy storage is well known. Could you tell me whether you will have a place for a new student in September? Thank you for your time.\n\nBest regards,\nLucía Martín",
  },
  {
    id: "en-introduce-interview",
    language: "en",
    kind: "introduce",
    title: h("Preséntate en la entrevista", "Introduce yourself at the interview"),
    brief: h(
      "Primera pregunta de la entrevista GKS: «Tell us about yourself». Escribe tu respuesta: quién eres, qué estudias, por qué Corea y qué quieres hacer. 50–120 palabras, con al menos tres de: My name is, I am from, I am interested in, because, I would like to.",
      "First question of the GKS interview: “Tell us about yourself”. Write your answer: who you are, what you study, why Korea and what you want to do. 50–120 words, with at least three of: My name is, I am from, I am interested in, because, I would like to.",
    ),
    checks: [
      { id: "length", min: 50, max: 120, unit: "words" },
      { id: "chunks", chunks: ["My name is", "I am from", "I am interested in", "because", "I would like to"], min: 3 },
      { id: "register", avoid: [...EN_INFORMAL, "stuff"] },
    ],
    model: "My name is Daniel Ortega and I am from Zaragoza, in the north of Spain. I am in my last year of computer science, and for my final project I built an app that helps elderly people book medical appointments by voice. I am interested in human-computer interaction because technology should be easy for everyone. I would like to do a master's degree in Korea, where many companies test new interfaces with real users. After that, I hope to work on accessible design.",
  },
  {
    id: "en-describe-desk",
    language: "en",
    kind: "describe",
    title: h("Describe el escritorio", "Describe the desk"),
    brief: h(
      "Describe la ilustración para alguien que no puede verla: qué hay, dónde está cada cosa y qué sugiere la escena. 40–100 palabras, con al menos tres de: there is, there are, on the left, on the right, in the background, next to.",
      "Describe the illustration for someone who cannot see it: what is there, where each thing is and what the scene suggests. 40–100 words, with at least three of: there is, there are, on the left, on the right, in the background, next to.",
    ),
    scene: "desk",
    sceneAlt: h("Un cuaderno abierto con un marcapáginas morado en el centro; a la izquierda, un lápiz largo y un tintero pequeño; a la derecha, un pasaporte morado con un globo terráqueo y un bolígrafo encima; al fondo, una tarjeta de identificación y dos estrellas.", "An open notebook with a purple bookmark in the middle; on the left, a long pencil and a small ink pot; on the right, a purple passport with a globe and a pen on it; in the background, an ID card and two stars."),
    checks: [
      { id: "length", min: 40, max: 100, unit: "words" },
      { id: "chunks", chunks: ["there is", "there are", "on the left", "on the right", "in the background", "next to"], min: 3 },
    ],
    model: "In the middle of the picture there is an open notebook with a purple bookmark. On the left there is a long pencil, and next to it there is a small ink pot. On the right there is a purple passport with a globe on the cover, and a pen is lying on top of it. In the background there is an ID card. The scene suggests that someone is preparing documents for a trip.",
  },
  {
    id: "en-notice-library",
    language: "en",
    kind: "notice",
    title: h("Entiende un aviso de la biblioteca", "Understand a library notice"),
    brief: h(
      "Lee el aviso, responde a las preguntas y escribe un mensaje breve a la biblioteca con una pregunta sobre los cambios. 20–80 palabras. Empieza con un saludo y usa Could you o I would like to know.",
      "Read the notice, answer the questions and write a short message to the library with a question about the changes. 20–80 words. Start with a greeting and use Could you or I would like to know.",
    ),
    notice: "CENTRAL LIBRARY – NOTICE\nFrom Monday 3 March, the second floor will be closed for repairs until Friday 14 March. Group study rooms will move to the ground floor. Books on hold can be collected at the main desk from 9:00 to 17:00. During this period, the library will close at 20:00 instead of 22:00.",
    questions: [
      { prompt: h("¿Hasta cuándo estará cerrada la segunda planta?", "Until when will the second floor be closed?"), options: ["Until Friday 14 March", "Until Monday 3 March", "Until 22:00"], answer: 0, hint: h("¿Qué fecha va justo después de «until»?", "Which date comes right after “until”?") },
      { prompt: h("¿Dónde estarán las salas de estudio en grupo?", "Where will the group study rooms be?"), options: ["On the ground floor", "On the second floor", "At the main desk"], answer: 0, hint: h("Busca «group study rooms»: ¿a dónde se mueven?", "Find “group study rooms”: where do they move?") },
      { prompt: h("¿A qué hora cerrará la biblioteca durante las obras?", "What time will the library close during the repairs?"), options: ["At 20:00", "At 22:00", "At 17:00"], answer: 0, hint: h("¿Qué hora va con «instead of»: la nueva o la de siempre?", "Which time goes with “instead of”: the new one or the usual one?") },
    ],
    checks: [
      { id: "length", min: 20, max: 80, unit: "words" },
      { id: "greeting", any: ["Dear", "Hello", "Good morning"] },
      { id: "question" },
      { id: "chunks", chunks: ["Could you", "I would like to know"], min: 1 },
      englishRegister,
    ],
    model: "Hello,\n\nI read the notice about the repairs on the second floor. I would like to know whether the computers on that floor will also move to the ground floor. Could you tell me where I can print documents until 14 March?\n\nThank you,\nMarta",
  },
  {
    id: "en-email-office",
    language: "en",
    kind: "message",
    title: h("Correo a la oficina internacional", "Email to the international office"),
    brief: h(
      "Escribe a la oficina internacional de Hanbit University para preguntar cuándo termina el plazo de la residencia y qué documentos necesitas. 50–130 palabras, con saludo y cierre formales, una pregunta y al menos dos de: I am writing to, Could you, I would appreciate, deadline.",
      "Write to the international office of Hanbit University to ask when the dormitory deadline is and which documents you need. 50–130 words, with a formal greeting and closing, a question and at least two of: I am writing to, Could you, I would appreciate, deadline.",
    ),
    checks: [
      { id: "length", min: 50, max: 130, unit: "words" },
      { id: "greeting", any: ["Dear"] },
      { id: "closing", any: EN_CLOSINGS },
      { id: "question" },
      { id: "chunks", chunks: ["I am writing to", "Could you", "I would appreciate", "deadline"], min: 2 },
      englishRegister,
    ],
    model: "Dear International Office,\n\nI am writing to ask about student housing for the spring semester. I have been selected as a GKS scholar and I will arrive in Seoul at the end of February. Could you tell me when the deadline for the dormitory application is? I would also like to know which documents I need to send, and whether a scanned copy of my passport is enough. I would appreciate any information you can give me.\n\nKind regards,\nPablo Ruiz",
  },
  {
    id: "en-describe-street",
    language: "en",
    kind: "describe",
    title: h("Describe la calle", "Describe the street"),
    brief: h(
      "Describe la calle de la ilustración: los edificios, los objetos y el momento del día que sugiere. 40–100 palabras, con al menos tres de: there is, there are, on the left, on the right, in the background, next to.",
      "Describe the street in the illustration: the buildings, the objects and the time of day it suggests. 40–100 words, with at least three of: there is, there are, on the left, on the right, in the background, next to.",
    ),
    scene: "seoul",
    sceneAlt: h("Una calle tradicional coreana: a los dos lados, casas con tejados verdes y ventanas grandes; farolillos colgados de un cable; al fondo, montañas moradas y un sol amarillo pálido; a la izquierda, un tulipán en una maceta; a la derecha, un pequeño cartel junto al camino.", "A traditional Korean street: houses with green roofs and large windows on both sides; paper lanterns on a wire; purple mountains and a pale yellow sun in the background; a tulip in a pot on the left; a small sign by the path on the right."),
    checks: [
      { id: "length", min: 40, max: 100, unit: "words" },
      { id: "chunks", chunks: ["there is", "there are", "on the left", "on the right", "in the background", "next to"], min: 3 },
    ],
    model: "This picture shows a quiet street in a traditional Korean neighbourhood. On both sides there are houses with dark green roofs and large windows. Paper lanterns hang from a wire above the street. In the background there are purple mountains and a pale yellow sun. On the left there is a purple tulip in a pot, and on the right there is a small sign next to the path. It looks like early evening.",
  },

  {
    id: "ko-email-professor",
    language: "ko",
    kind: "message",
    title: h("Correo a una profesora en coreano"),
    brief: h("Escribe a la profesora Kim para pedirle una cita y preguntarle por su laboratorio. Usa 합니다체: saluda (안녕하십니까), preséntate, explica tu interés, haz una pregunta y despídete (감사합니다). 80–300 caracteres, con al menos dos de: 저는, 관심이 있습니다, 고 싶습니다, 혹시."),
    checks: [
      { id: "length", min: 80, max: 300, unit: "characters" },
      { id: "greeting", any: ["안녕하십니까", "안녕하세요"] },
      { id: "closing", any: ["감사합니다", "드림", "올림"] },
      { id: "question" },
      { id: "chunks", chunks: ["저는", "관심이 있습니다", "고 싶습니다", "혹시"], min: 2 },
      koreanFormal,
    ],
    model: "김 교수님, 안녕하십니까.\n저는 스페인 발렌시아 대학교에서 화학공학을 공부하는 루시아 마르틴입니다. 교수님의 에너지 저장 연구에 관심이 있습니다. 대학원에서 이 분야를 더 깊이 연구하고 싶습니다. 혹시 다음 주에 짧게 면담을 할 수 있을까요?\n감사합니다.\n루시아 마르틴 드림",
  },
  {
    id: "ko-introduce-class",
    language: "ko",
    kind: "introduce",
    title: h("Preséntate en la clase de coreano"),
    brief: h("Preséntate a tus compañeros del curso de idiomas: nombre, país, qué estudias y qué te gusta. Usa 해요체 o 합니다체. 60–200 caracteres, con al menos tres de: 저는, 이에요, 예요, 에서 왔어요, 공부해요, 좋아해요, 만나서 반갑습니다."),
    checks: [
      { id: "length", min: 60, max: 200, unit: "characters" },
      { id: "chunks", chunks: ["저는", "이에요", "예요", "에서 왔어요", "공부해요", "좋아해요", "만나서 반갑습니다"], min: 3 },
      koreanPolite,
    ],
    model: "안녕하세요. 저는 다니엘이에요. 스페인 사라고사에서 왔어요. 대학교에서 컴퓨터공학을 공부해요. 주말에는 등산하고 한국 드라마 보는 것을 좋아해요. 만나서 반갑습니다.",
  },
  {
    id: "ko-describe-garden",
    language: "ko",
    kind: "describe",
    title: h("Describe la ilustración en coreano"),
    brief: h("Describe la ilustración: qué hay y dónde está cada cosa. 50–200 caracteres, con al menos tres de: 있어요, 있습니다, 가운데에, 왼쪽에, 오른쪽에, 앞에, 뒤에, 위에, 안에."),
    scene: "garden",
    sceneAlt: h("En el centro, un tulipán morado grande bajo una campana de cristal, sobre un pedestal; a la izquierda, un trofeo sobre unos libros; a la derecha, un tulipán pequeño en una maceta; al fondo, estrellas amarillas."),
    checks: [
      { id: "length", min: 50, max: 200, unit: "characters" },
      { id: "chunks", chunks: ["있어요", "있습니다", "가운데에", "왼쪽에", "오른쪽에", "앞에", "뒤에", "위에", "안에"], min: 3 },
      koreanPolite,
    ],
    model: "그림 가운데에 큰 보라색 튤립이 있어요. 튤립은 유리 덮개 안에 있어요. 왼쪽에는 책 위에 트로피가 있어요. 오른쪽에는 작은 화분이 있고 화분에도 튤립이 있어요. 뒤에 노란 별이 두 개 있어요.",
  },
  {
    id: "ko-notice-dorm",
    language: "ko",
    kind: "notice",
    title: h("Entiende un aviso de la residencia"),
    brief: h("Lee el aviso, responde a las preguntas y escribe un mensaje corto a la conserjería (관리실) con una pregunta, por ejemplo si puedes subir una maleta pesada. 30–150 caracteres. Usa 혹시, 궁금합니다 o 알려 주시면."),
    notice: "기숙사 공지\n3월 10일(월)부터 3월 14일(금)까지 엘리베이터 점검이 있습니다. 점검 시간은 오전 10시부터 오후 4시까지입니다. 이 시간에는 계단을 이용해 주십시오. 택배는 1층 관리실에서 받을 수 있습니다.",
    questions: [
      { prompt: h("¿Cuántos días dura la revisión?"), options: ["5일", "3일", "10일"], answer: 0, hint: h("¿Qué días marcan 부터 y 까지? Cuéntalos de lunes a viernes.") },
      { prompt: h("¿Qué hay que usar durante la revisión?"), options: ["계단", "엘리베이터", "관리실"], answer: 0, hint: h("¿Qué pide la frase que termina en -(으)십시오?") },
      { prompt: h("¿Dónde se recogen los paquetes (택배)?"), options: ["1층 관리실", "3층 사무실", "기숙사 정문"], answer: 0, hint: h("Busca 택배: ¿qué lugar va delante de 에서?") },
    ],
    checks: [
      { id: "length", min: 30, max: 150, unit: "characters" },
      { id: "question" },
      { id: "chunks", chunks: ["혹시", "궁금합니다", "알려 주시면"], min: 1 },
      koreanPolite,
    ],
    model: "안녕하세요. 304호 학생입니다. 혹시 점검 기간에 무거운 짐을 옮겨야 하면 어떻게 해야 하나요? 알려 주시면 감사하겠습니다.",
  },
  {
    id: "ko-email-office",
    language: "ko",
    kind: "message",
    title: h("Correo a la oficina internacional en coreano"),
    brief: h("Escribe a la oficina internacional (국제교류처) para preguntar hasta cuándo hay que entregar los documentos de la beca. 합니다체, con saludo, una pregunta y cierre. 80–300 caracteres, con al menos dos de: 문의드립니다, 서류, 제출, 언제까지."),
    checks: [
      { id: "length", min: 80, max: 300, unit: "characters" },
      { id: "greeting", any: ["안녕하십니까", "안녕하세요"] },
      { id: "closing", any: ["감사합니다", "드림", "올림"] },
      { id: "question" },
      { id: "chunks", chunks: ["문의드립니다", "서류", "제출", "언제까지"], min: 2 },
      koreanFormal,
    ],
    model: "안녕하십니까.\n저는 이번 학기에 GKS 장학생으로 선발된 파블로 루이스입니다. 장학금 서류 제출에 대해 문의드립니다. 건강 검진 결과와 여권 사본은 언제까지 제출해야 합니까? 파일로 보내도 되는지도 알고 싶습니다.\n감사합니다.\n파블로 루이스 드림",
  },
  {
    id: "ko-describe-street",
    language: "ko",
    kind: "describe",
    title: h("Describe la calle en coreano"),
    brief: h("Describe la calle de la ilustración: los edificios, los objetos y dónde están. 50–200 caracteres, con al menos tres de: 있어요, 있습니다, 양쪽에, 왼쪽에, 오른쪽에, 앞에, 뒤에, 위에."),
    scene: "seoul",
    sceneAlt: h("Una calle tradicional coreana: a los dos lados, casas con tejados verdes y ventanas grandes; farolillos colgados de un cable; al fondo, montañas moradas y un sol amarillo pálido; a la izquierda, un tulipán en una maceta; a la derecha, un pequeño cartel junto al camino."),
    checks: [
      { id: "length", min: 50, max: 200, unit: "characters" },
      { id: "chunks", chunks: ["있어요", "있습니다", "양쪽에", "왼쪽에", "오른쪽에", "앞에", "뒤에", "위에"], min: 3 },
      koreanPolite,
    ],
    model: "이 그림은 한국의 전통 마을 길이에요. 길 양쪽에 한옥이 있어요. 집 위에 등이 걸려 있어요. 뒤에 보라색 산과 노란 해가 있어요. 왼쪽에는 화분이 있고 오른쪽에는 작은 안내판이 있어요.",
  },
];
