# QA · Progreso guardado sin cuenta (2026-12-01)

**Requisito del responsable:**
- De momento no hay inicio de sesión: los usuarios exploran libremente.
- Todo lo que hagan debe guardarse hasta que haya backend y base de datos reales.

**Resultado:** se cumple, con dos huecos corregidos en esta validación y una excepción que decide el responsable.

| Situación | Qué pasa con el progreso |
| --- | --- |
| Recargar | Todo se conserva. |
| Cerrar el navegador | Todo se conserva. |
| La pestaña se descarta en el móvil | Todo se conserva. |
| Sin conexión | Todo se conserva. |
| Ciclo de práctica a medias | Se reanuda donde se dejó (antes se perdía). |
| Test de nivel a medias | Conserva las destrezas terminadas (antes se perdía entero). |

## Dónde vive el progreso

- **Almacén:** el `localStorage` del navegador, con 34 claves `learnv-*` (ver `packages/schemas/src/sync-keys.ts`).
- **Sin servidor:** la build de GitHub Pages no tiene cuenta ni hace ninguna petición a `/api`.
- **Protección:** al arrancar se pide almacenamiento persistente (`navigator.storage.persist()`).
- **Copia de seguridad:** Perfil > «Copia de seguridad del dispositivo» exporta e importa un JSON con todo el progreso. Quedan fuera los diagnósticos y las cachés técnicas.

## Cuándo se guarda cada cosa

| Qué | Clave | Cuándo |
| --- | --- | --- |
| Etapas: intentos, nota, superada | `learnv-language-tests-v1` | Al terminar cada ciclo |
| Memoria por concepto e ítem, totales diarios | `learnv-learner-model-v1` | Al terminar cada ciclo; en el test de nivel, al terminar cada destreza (**nuevo**) |
| Ciclo en curso | `learnv-cycle-session-v1` (**nueva**) | Tras cada paso, el texto 0,5 s después de dejar de escribir, y al ocultar o cerrar la pestaña |
| Tarjetas de repaso (FSRS) | `learnv-review-v1` | Con cada nota |
| Resultado del test de nivel | `learnv-placement-v1` | Al terminar cada destreza (**nuevo**; antes, solo al final) |
| Racha, días activos, minutos | `learnv-learning-journey-v1` | Mientras se practica |
| Meta diaria e intención | `learnv-study-plan-v1` | Al elegirla |
| Tablero y sugerencias descartadas | `learnv-task-board-v1`, `learnv-board-suggestions-v1` | Con cada cambio |
| Tareas de Beca y documentos | `learnv-progress-v1` | Con cada cambio |
| Perfil del candidato | `learnv-applicant-profile-v1` | Con cada cambio |
| Simulador escrito, laboratorio de escritura, borradores de misiones | `learnv-written-simulator-v1`, `learnv-writing-lab-v1`, `learnv-mission-drafts-v1` | Mientras se escribe |
| Misiones, retos, pegatinas | `learnv-missions-v1`, `learnv-challenges-v1`, `learnv-stickers-v1` | Al completarlos |
| Recursos, guía de becario, preparación cultural | `learnv-resource-progress-v1`, `learnv-scholarship-life-v1`, `learnv-culture-preparation-v1` | Con cada marca |
| Preferencias | `learnv-theme-v1`, `learnv-locale-v1`, voces, efectos, inmersión, recordatorios, recorridos, vista de la ruta (`learnv-path-view-v1`, solo del dispositivo) | Al cambiarlas |

## Cambios de esta validación

1. **El ciclo de práctica se reanuda.**
   - Antes, un ciclo de 5–20 minutos solo se guardaba en el resultado. Una recarga o una pestaña descartada por el móvil lo perdían entero.
   - Ahora el estado completo se guarda en el dispositivo tras cada paso: plan, respuestas, escalera, seguridad, texto de producción, meta, tiempo y reloj del modo examen.
   - Al volver a la etapa, el ciclo sigue donde estaba, con el aviso «Sigues donde lo dejaste» y el botón «Empezar de nuevo».
   - **Cuándo se descarta lo guardado:**
     - al terminar el ciclo;
     - si la etapa ya tiene otro intento terminado;
     - después de 3 días;
     - tras una actualización de la app, porque lleva la revisión del build.
   - **Qué no se guarda ni se sincroniza:**
     - es solo del dispositivo (`DEVICE_ONLY`) y no entra en la copia;
     - la grabación de voz no se guarda.
   - El diálogo de salida ahora dice que las respuestas quedan guardadas.
2. **El test de nivel guarda cada destreza al terminarla:** etapas desbloqueadas y memoria inicial del alumno. Si se sale a mitad, solo se pierde la destreza en curso.
3. **Fallo encontrado y corregido durante la prueba:** al pulsar «Empezar de nuevo», el ciclo descartado volvía a guardarse al desmontarse. Sin el arreglo, habría reaparecido en la siguiente visita.

## Excepción: entrevista con el chatbot (decisión del responsable)

- **Situación actual:**
  - una entrevista a medias se pierde al cerrar el panel o recargar;
  - las entrevistas terminadas sí guardan su resultado (journey y adaptación);
  - el log interno de puntuación se guarda por respuesta.
- **Por qué no se ha cambiado:** la pantalla promete «Tus respuestas no se guardan ni se envían».
- **Opción:** reanudarla exigiría guardar en el dispositivo el texto de las respuestas hasta terminar y cambiar esa promesa por «se guardan solo en este dispositivo hasta que termines».

## Límites sin backend (se mantienen hasta tener base de datos)

- **Borrar los datos del sitio** o usar el modo privado elimina el progreso. La copia del dispositivo es la red de seguridad.
- **Safari** puede borrar los datos de una web no instalada tras 7 días sin visitarla.
  - Instalar la app en la pantalla de inicio (PWA) lo evita.
  - `storage.persist()` lo pide en los navegadores que lo admiten.
  - El panel de copia indica si el almacenamiento está protegido.
- **Cada navegador y dispositivo tiene su propio progreso.** Para pasarlo a otro: exportar la copia e importarla.
- **La API de cuenta** (Fase 6) ya existe y sincroniza las mismas claves cifradas cuando se active. Las claves de solo dispositivo, como el ciclo en curso, seguirán sin subirse.

## Verificación

- **`e2e/persistence.spec.ts`**, con trabajo real en la interfaz:
  - Documentos al tablero, tema oscuro y meta de 20 minutos sobreviven a una recarga y a una sesión de navegador nueva (solo `localStorage`, sin memoria ni `sessionStorage`). Ninguna clave desaparece y no hay peticiones a `/api`.
  - Un ciclo a medias vuelve igual tras recargar y en un navegador nuevo: el mismo ítem, el mismo paso y la seguridad marcada. «Empezar de nuevo» lo borra.
  - El test de nivel deja la memoria del alumno sembrada al acabar la primera destreza, antes de terminar.
- **`saved-cycle.test.ts`:** validación del ciclo guardado (reciente, en curso, bien formado; repara los campos pequeños).
- **Historia 67:** el progreso de cada ítem del ciclo guardado gana `revealed` («Cómo se corrige» ya mostrado). Es opcional: un ciclo guardado antes de la historia se lee como no revelado (`socratic.test.ts`). Las voces neuronales grabadas no guardan nada en `localStorage`; tras la primera escucha, el service worker guarda el mp3 en su caché de recursos.
- **Ya existían:** copia del dispositivo (ida y vuelta, exclusiones, ámbito QA, restauración si falla la escritura) y build sin cuenta sin peticiones.
