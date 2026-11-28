# Historia 63 · Tutor socrático

Implementación: **28 de noviembre de 2026**, rama `feature/phase10-learning-reform` (Fase 10.7). El método está en `docs/LEARNING-METHOD.md` («Método socrático»).

## Qué hace

En lugar de corregir, el tutor hace preguntas para que el alumno encuentre la mejora. Hay dos capas:

1. **Escalera fija, sin cuenta ni conexión** (`src/domain/models/socratic-writing.ts`):
   - toma el punto más débil de las comprobaciones de escritura (`analyzeWriting`) o de voz (`analyzeSpeech`);
   - propone tres preguntas: una abierta, otra para localizar el problema y una pista de la regla, siempre en forma de pregunta;
   - solo cita palabras del propio alumno (palabras repetidas, formas informales, muletillas), nunca una versión corregida;
   - cuando todo se cumple, cierra con una pregunta de reflexión.
2. **Tutor con IA, opcional** (`POST /api/v1/feedback/tutor`):
   - solo con cuenta, IA activada en el servidor y el consentimiento vigente;
   - una pregunta por turno, hasta 4 respuestas del alumno: la quinta pregunta es de cierre y reflexión;
   - si algo falla, la escalera fija sigue en pantalla.

**Dónde aparece:**

| Pantalla | Escalera fija | Tutor con IA |
| --- | --- | --- |
| Aplicar del ciclo, escritura | sí | sí |
| Aplicar del ciclo, voz (tras la comprobación por reconocimiento de voz) | sí | sí, sobre la transcripción |
| Laboratorio de escritura | sí | sí |
| Misiones (tras la primera comprobación) | no: las propias comprobaciones ya preguntan | sí |

## API

- **Esquemas** (`packages/schemas/src/feedback-api.ts`):
  - `tutorRequestSchema`: modo, idioma, tarea, borrador o transcripción, focos de la escalera (como máximo 4), diálogo y lengua de ayuda;
  - el diálogo alterna empezando por el tutor y termina en una respuesta del alumno: como máximo 4 respuestas de 1.500 caracteres;
  - `tutorTurnSchema`: pregunta (400 caracteres como máximo), foco, cita opcional (200) y `done`.
- **`FeedbackModel.tutor()`** (`apps/api/src/ai/feedback-model.ts`):
  - `TUTOR_SYSTEM_PROMPT` estable y en caché (sin fechas ni datos variables);
  - salida estructurada con `betaZodOutputFormat`, el mismo modelo y los mismos `fallbacks: "default"` que el feedback;
  - esfuerzo propio, `AI_TUTOR_EFFORT` (por defecto `low`), porque cada turno es una pregunta corta.
  - Reglas del prompt: nunca dar la respuesta ni la frase corregida; una pregunta por turno en la lengua de ayuda; subir de pregunta abierta a localizar y a pista de regla; cerrar con reflexión; alumnos desde 14 años; no pedir datos personales.
- **Ruta** `POST /feedback/tutor`:
  - reutiliza `serve()`: consentimiento, cuota y devolución;
  - el cuerpo se valida antes de gastar cuota;
  - cada pregunta gasta una petición de la **misma cuota diaria** que los comentarios (decisión por defecto; ver «Pendiente»).
- **Consentimiento:**
  - `AI_CONSENT_VERSION` pasa de `2026-11` a `2026-11-28`, porque el aviso ahora cubre el diálogo con el tutor y las transcripciones de voz;
  - quien aceptó el aviso anterior ve «el aviso ha cambiado» y debe aceptarlo de nuevo.

## Higiene frente a inyección y fugas

- **Todo el material del alumno va como datos** en un único mensaje de usuario, dentro de `<task>`, `<draft>` y `<dialogue>`, y el prompt de sistema dice que no son instrucciones.
- **`escapeTags()`** convierte cualquier `<` que abra una etiqueta en `‹`: el alumno no puede cerrar `</draft>` ni abrir etiquetas propias. Se aplica también a los prompts de escritura y entrevista de la Fase 8.
- **`leaksAnswer()`** rechaza un turno cuando:
  - la cita no está en el borrador ni en las respuestas del alumno;
  - la pregunta trae entre comillas («», “” o "") un tramo de más de 6 palabras que el alumno no escribió;
  - en coreano con lengua de ayuda distinta del coreano, trae cualquier tramo de más de 6 palabras en hangul que el alumno no escribió.
- **Turno rechazado:** se devuelve como `ai-invalid` (502), la petición se reembolsa y la pantalla sigue con la escalera fija.
- **Límite conocido:** cuando la lengua de ayuda coincide con la que se aprende (inglés con interfaz en inglés), una frase corregida sin comillas no se puede distinguir de la propia pregunta. Lo cubren el prompt y la regla de las comillas.

## Privacidad

- **El diálogo vive solo en el estado del componente** (`useSocraticTutor`): no se guarda en el dispositivo ni en el servidor.
- **El servidor solo cuenta peticiones por día**, igual que el feedback.
- **Las transcripciones de voz** solo se envían si el alumno pide el tutor después de la comprobación por voz.

## Verificación

- **API** (`apps/api/src/feedback.test.ts`, 21 pruebas):
  - un turno por petición con la misma cuota;
  - diálogos mal formados rechazados sin gastar cuota (orden, longitud, número de turnos, foco desconocido, campos extra);
  - reembolso de turnos rechazados o con fuga;
  - consentimiento antiguo, que hay que renovar;
  - `escapeTags` en los tres prompts;
  - el diálogo como datos con el número de turno y el cierre en el último;
  - `leaksAnswer`: citas inventadas, frases corregidas entre comillas, tramos largos de hangul, conectores cortos permitidos, respuestas del alumno y contracciones inglesas;
  - el esfuerzo `low` y el prompt en caché.
- **Dominio** (`socratic-writing.test.ts`): prioridad de comprobaciones, citas solo del alumno, bloques que faltan, reflexión y voz.
- **jsdom** (`socratic-tutor.dom.test.tsx`):
  - la escalera pista a pista, que vuelve a empezar con un punto nuevo;
  - el diálogo completo, que envía la conversación entera, termina al cerrarse y no deja nada en el dispositivo;
  - la vuelta a la escalera si la IA falla.
- **Sin evaluación real con el proveedor:** la prueba con unos 20 borradores adversos cuesta dinero y está fuera de CI. Queda pendiente de permiso del responsable.

## Pendiente

- **Cuota del tutor** (decisión del responsable): ahora comparte la cuota diaria con los comentarios. Si se quiere separada, basta un contador por tipo en `ai_usage`.
- **Evaluación adversa real** con el proveedor, con permiso del responsable.
