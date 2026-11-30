# QA · Fase 10 — Reforma del aprendizaje de idiomas

Rama `feature/phase10-learning-reform`, apilada sobre `feature/phase9-visual-polish` (feb2b70). El método está en `docs/LEARNING-METHOD.md` y las historias en `docs/QA-STORY-63.md` y `docs/QA-STORY-64.md` (en las etapas 10.7 y 10.8).

## 10.0 · Línea base (2026-11-25)

### Decisiones del responsable (2026-11-24)

- **Método socrático:**
  - escaleras de preguntas guía escritas por ítem, sin cuenta ni conexión;
  - además, un tutor de IA opcional para escritura y voz, que nunca da la respuesta. Exige cuenta, consentimiento y cuota.
- **Puntero propio:**
  - activo por defecto en escritorio (ratón o trackpad), con un interruptor en Perfil > Efectos;
  - se apaga del todo en táctil, con movimiento reducido, con los efectos desactivados y en los campos de texto.
- **Contenido:**
  - se conservan las 132 etapas por idioma y las 18 avanzadas;
  - las sesiones pasan a ser ciclos con formatos nuevos;
  - primero se reescriben las etapas más flojas.
- **Motivación:** misiones de uso real, mapa de dominio, retos de temporada y un compañero del diario.
- **Compañero:** un marcapáginas de tulipán.
- **Audio coreano:** voz del navegador; las tríadas de consonantes (ㄱ/ㅋ/ㄲ) se aplazan hasta tener grabaciones nativas.
- **Coreano sin revisión nativa:**
  - el contenido pasa comprobaciones automáticas;
  - la práctica en coreano lleva un aviso visible;
  - el campo `review` queda preparado para un revisor futuro.

### Auditoría de contenido

**`scripts/content-audit.mjs`** carga los bancos TypeScript con `runnerImport` de Vite (módulo `src/infrastructure/data/content-audit.ts`) y mide las etapas ya construidas.

**Heurísticas:**
- **Enunciado plantilla:** el mismo texto de pregunta aparece en 3 etapas o más del mismo idioma. Antes de comparar se ignoran las citas, los paréntesis y los números.
- **Feedback genérico:** todas las opciones incorrectas reciben la misma explicación una vez se quita su propio texto.
- **Ítem débil:** el que cumple cualquiera de las dos condiciones anteriores.
- **Repetición:** simula `getAttemptQuestions` y anota el intento en el que el alumno ya ha visto todo el banco de la etapa.
- **Texto tras cada respuesta:** el feedback más largo de las opciones más la lección, el ejemplo y la transferencia.

**Resultados** (las 22 etapas normales y las 3 avanzadas por habilidad):

| Idioma | Habilidad | Etapas | Ítems | Enunciado plantilla | Feedback genérico | Ítems débiles | Producción mínima |
| --- | --- | --- | --- | --- | --- | --- | --- |
| en | reading | 25 | 153 | 63 (41 %) | 121 (79 %) | 137 (90 %) | 35 palabras, 70–170 caracteres |
| en | grammar | 25 | 153 | 68 (44 %) | 98 (64 %) | 123 (80 %) | 35 palabras, 70–170 caracteres |
| en | vocabulary | 25 | 153 | 66 (43 %) | 98 (64 %) | 123 (80 %) | 35 palabras, 70–170 caracteres |
| en | writing | 25 | 153 | 142 (93 %) | 99 (65 %) | 143 (93 %) | 100–250 palabras, 100–320 caracteres |
| en | listening | 25 | 153 | 136 (89 %) | 99 (65 %) | 137 (90 %) | — |
| en | pronunciation | 25 | 153 | 136 (89 %) | 99 (65 %) | 137 (90 %) | — |
| ko | reading | 25 | 153 | 63 (41 %) | 121 (79 %) | 137 (90 %) | 70 caracteres |
| ko | grammar | 25 | 153 | 66 (43 %) | 104 (68 %) | 129 (84 %) | 70 caracteres |
| ko | vocabulary | 25 | 153 | 66 (43 %) | 117 (76 %) | 139 (91 %) | 70 caracteres |
| ko | writing | 25 | 153 | 142 (93 %) | 99 (65 %) | 143 (93 %) | 80–400 caracteres |
| ko | listening | 25 | 153 | 136 (89 %) | 99 (65 %) | 137 (90 %) | — |
| ko | pronunciation | 25 | 153 | 136 (89 %) | 99 (65 %) | 137 (90 %) | — |
| **Total** | | 300 | 1.836 | 1.220 (66 %) | 1.253 (68 %) | 1.622 (88 %) | |

**Más datos de la misma auditoría:**
- **Variedad:** las 300 etapas tienen un único tipo de ejercicio (opción múltiple de 4).
- **Repetición:** en las 300 etapas el alumno ya ha visto todo el banco en el segundo intento.
- **Muros de texto:** tras cada respuesta aparecen 396 caracteres de media.
- **Autoevaluación:** hay 900 casillas autoevaluadas, 3 por etapa.
- **Reparto por proporción de ítems débiles:**

  | Ítems débiles | Etapas |
  | --- | --- |
  | 100 % | 207 |
  | 80–99 % | 26 |
  | 50–79 % | 55 |
  | menos del 50 % | 12 (las 22 de cada habilidad, escritas a mano con un porqué por opción) |

**Lectura:**
- **Escritura, escucha y pronunciación son las peores:** cerca del 90 % de sus enunciados son plantillas que preguntan sobre la tarea y no sobre el idioma. Confirma la ola A de 10.3: escucha, escritura y pronunciación, etapas 1–6, en los dos idiomas.
- **Lectura, gramática y vocabulario tienen enunciados más propios** (41–44 % de plantilla), pero entre el 64 y el 79 % de su feedback es genérico. Es la ola B de 10.5.
- **La heurística de plantilla también marca las etapas avanzadas** (57–71 % de ítems débiles): sus preguntas repiten enunciado entre las 3 etapas de cada habilidad. Sus opciones sí tienen un porqué propio.

**Ratchet.** `src/infrastructure/data/content-audit.test.ts` fija los techos medidos. Cada ola de contenido los baja.

| Medida | Techo |
| --- | --- |
| Enunciados plantilla | 1.220 |
| Feedback genérico | 1.253 |
| Ítems débiles | 1.622 |
| Texto tras cada respuesta | 396 caracteres |

### Presupuestos y rendimiento de partida

- **El código de la app no cambia en 10.0.** Las cifras de partida son las del cierre de 9.7 sobre feb2b70.
- **JS de arranque:** 391.017 B (129.214 gzip) de 400.000 / 130.000. Quedan unos 786 B gzip.
- **CSS de arranque:** 204.844 B (40.984 gzip) de 205.000 / 41.400. Quedan 156 B.
- **Todo lo nuevo de la Fase 10 debe cargarse diferido:** bancos, pantallas, compañero, cursor y scroll.
- **Lighthouse móvil, mediana de 5** (A/B de 9.7, misma build):

| Ruta | Puntuación | FCP | LCP | CLS |
| --- | --- | --- | --- | --- |
| `/` | 67 | 2.35 s | 3.30 s | 0 |
| `/study/korean` | 81 | 2.96 s | 3.67 s | 0 |
| `/tests/en/en-reading-01` | 81 | 2.81 s | 4.24 s | 0 |
| `/profile` | 90 | 2.15 s | 3.19 s | 0 |

### Medidas de eficacia del aprendizaje

**Hoy la app no puede medir aprendizaje:**
- cada pregunta solo admite un intento, así que «a la primera» y «resultado» son lo mismo;
- no hay pistas, ni seguridad en la respuesta, ni memoria por concepto;
- solo se guarda la nota de cada intento (`learnv-language-tests-v1`) y el estado FSRS de las tarjetas de repaso.

**La red de smoke no sirve de línea base:** sus respuestas están programadas, así que su acierto no dice nada del aprendizaje.

**Definiciones para el panel local «Cómo aprendes» de 10.9** (sin telemetría):

| Medida | Definición |
| --- | --- |
| Acierto a la primera | Ítems acertados sin pista entre ítems contestados, por semana. |
| Uso de pistas | Ítems resueltos con algún peldaño de la escalera. |
| Retención diferida | Acierto en los repasos FSRS de conceptos vistos hace 6 días o más. |
| Calibración | Diferencia entre la seguridad declarada y el acierto real. |
| Tiempo de práctica | El que ya mide el journey (`dailySeconds`). |

La comparación honesta de antes y después solo será posible con un piloto voluntario (decisión pendiente del responsable), porque los datos de cada alumno no salen del dispositivo.

### Pendiente del responsable

- **Tutor de IA:**
  - cuota compartida con el feedback de la Fase 8 o separada;
  - subida de `AI_CONSENT_VERSION` por el nuevo uso.
- **Diseño:** si las «cubiertas del diario» (recompensa cosmética de los retos) encajan en DESIGN.md.
- **Medición:** un piloto voluntario con 3–5 alumnos para medir la eficacia.

### Verificación de 10.0

- `content-audit.test.ts`: 5 pruebas.
- `tsc -b`, ESLint y arquitectura en verde.
- `node scripts/content-audit.mjs` reproduce las cifras de esta sección.

## 10.1 · Dominio y arreglo rápido (2026-11-25)

### Arreglo: la pronunciación avanzada (a118264)

- **El fallo:** en las 6 etapas C1 de pronunciación, el modelo que se escuchaba y que `SpeechCheck` comparaba era el pasaje de la primera pregunta, es decir, el texto completo del escenario. Se pedía repetir un artículo entero.
- **Arreglo:** `ProductionTask` gana `speakingModel`.
  - Esas etapas usan los ejemplos de pronunciación de su propio escenario.
  - Las marcas de pausa « / » pasan a comas y las MAYÚSCULAS de acento a minúsculas, para que la voz sintética las lea con naturalidad.
- **Test:** el modelo mide entre 40 y 260 caracteres, no es el pasaje y no contiene marcas.
- **`speakingKeywords` no se añadió:** `SpeechCheck` ya saca las palabras clave del modelo.

### Modelos de dominio (d2fab90, 3b09e7b, f4e82cd)

- **`exercise.ts`:** unión discriminada de 14 tipos de actividad.
  - Cada ítem lleva conceptos, nivel del 1 al 5, escalera socrática, porqué por opción y ayuda en es/en/ko.
  - `fromLegacyQuestion` adapta las preguntas actuales. Un test comprueba que las 300 etapas producen ítems válidos, con al menos 5 por etapa y la explicación como último peldaño.
- **`answer-check.ts`, corrección tolerante:**
  - nunca cuentan las mayúsculas, la puntuación final ni los espacios repetidos;
  - en coreano se acepta el 띄어쓰기, con una nota;
  - en inglés, un desliz dentro de una palabra de 5 letras o más se acepta como errata anotada, pero nunca en sus dos últimas letras, donde está la gramática (studies/studied es un error);
  - a una terminación (inglés) o a un jamo (coreano) de distancia es «casi»: sigue siendo incorrecto, pero la escalera empieza con «revisa una sola letra»;
  - las respuestas erróneas conocidas devuelven su malentendido.
- **`socratic.ts`:**
  - el primer peldaño es la pregunta de la opción elegida, el diagnóstico del texto escrito o el aviso de «casi»;
  - después vienen el contraste, acotar (quita opciones) y la explicación;
  - tras la explicación hay que producir la respuesta;
  - puntuación 1 / 0,5 / 0; evidencia 1 / 0,6 / 0,3 / 0;
  - «¿Por qué?» en 1 de cada 4 aciertos (en 1 de cada 2 con conceptos nuevos y siempre con «dudando»), sembrado.
- **`learner-model.ts`** (`learnv-learner-model-v1`, store en `learner-model-store.ts`, mezcla en `sync-merge.ts`):
  - Elo por concepto;
  - una tarjeta FSRS por concepto;
  - trazas por ítem y totales por día;
  - normalizador con límite de 1.500 ítems y 60 días.
- **`adaptive-selection.ts`:**
  - prefiere ítems con un acierto previsto entre 0,75 y 0,92 y aparta los últimos vistos;
  - un concepto no ocupa más de media sesión e intercala conceptos;
  - baraja las opciones y reasigna la respuesta y la escalera;
  - escalera de formato: baja tras 2 fallos, sube tras 3 aciertos a la primera.
- **`cycle.ts`:**
  - ciclos de 5, 10 o 20 minutos;
  - calentamiento con lo que se olvida (vacío para un alumno nuevo);
  - en lectura, gramática y vocabulario, los ciclos de 5 y 10 minutos piden 1–3 frases (12 palabras o 30 caracteres) en lugar de un párrafo.

### Cambios respecto al plan

- **Criterio de «dominado».** El plan pedía p ≥ 0,85 y recuerdo ≥ 0,9.
  - Con el Elo, 40 aciertos seguidos apenas llevan p a 0,86 (25 aciertos: 0,82), así que declararía el dominio muy tarde.
  - Ahora se exigen 8 de las últimas 10 respuestas a la primera (con al menos 6 respuestas) y recuerdo ≥ 0,9, que es la evidencia que mostrará el mapa de dominio.
  - θ solo sirve para elegir ítems.
- **Prioridad de la selección.** Si los ítems nuevos son todos de un concepto, gana no repetir: se usan esos ítems aunque se pase el tope de concepto, antes que recuperar ítems recién vistos.
- **Ubicación de las pruebas.** Las pruebas del ciclo con bancos reales están en `src/infrastructure/data/practice-cycle.test.ts`, porque el dominio no puede importar infraestructura (`check-architecture.mjs`).

### Verificación

- Vitest: 1.197 pruebas (51 nuevas en el dominio, 6 del ciclo con bancos reales, 1 de sincronización).
- `tsc`, ESLint y arquitectura en verde.
- Build: JS de arranque 391.017 B (sin cambio en bytes; el dominio nuevo no entra en el arranque) y CSS 204.844 B.
- Smoke y red visual: 406/406. Dispositivos: 150/150.
- 10.1 no cambia nada visible: la sesión nueva llega en 10.2.

## 10.2 · Ciclo de práctica en pantalla (2026-11-26)

`CycleSessionPage` sustituye a `TestSessionPage` en `/tests/:language/:stageId`, para las 300 etapas. Las preguntas actuales entran por el adaptador de 10.1. `TestSessionPage.tsx` y `TestResultView.tsx` se han borrado.

### Flujo

1. **Plan:**
   - el alumno elige 5, 10 o 20 minutos y ve lo que incluye el ciclo y la duración estimada;
   - el modo examen con tiempo es opcional; ya no se impone en los reintentos;
   - en el primer intento siguen las notas de herramienta y de espiral.
2. **Input** (solo en escucha): el vídeo o el guion van antes de las preguntas, que tratan sobre él.
3. **Ítems:** primero el calentamiento (solo con etapas ya intentadas), después el contraste y la práctica guiada.
   - **Comprobar en dos pasos:** elegir no responde; se responde al pulsar «Comprobar». Así las flechas de un grupo de radios ya no envían respuestas por accidente.
   - **Confianza** («Seguro» / «Dudando»), opcional y antes del primer intento.
   - **Al fallar:**
     - aparece el siguiente peldaño de la escalera y nunca la respuesta;
     - la opción probada queda tachada y deshabilitada, igual que las que quita una pista;
     - hay que dar la respuesta incluso tras la explicación.
   - **Al acertar:**
     - una línea de feedback (el porqué de la opción correcta y las notas de errata o 띄어쓰기);
     - lección, ejemplo y el porqué de las opciones probadas, solo bajo demanda;
     - a veces, «¿Por qué funciona?»;
     - el foco pasa a «Continuar».
   - **Escalera de formato:** cuando cambia de nivel, los ítems guiados que quedan se reordenan por cercanía de formato.
4. **Aplicar:** la producción da la evidencia; ya no hay casillas que marcar.
   - **Escritura:** la app comprueba la longitud de la tarea y los bloques pedidos. Los criterios se muestran como lista para revisar.
   - **Lectura, gramática y vocabulario** en ciclos de 5 o 10 minutos: 1–3 frases.
   - **Escucha:** resumen de 1–2 frases (8 palabras o 20 caracteres). Si se abrió la transcripción del guion, o no se escuchó, la escucha no queda verificada.
   - **Voz:**
     - «comprobada» si `SpeechCheck` reconoce la mitad de las palabras clave;
     - «autoevaluada» si se grabó y el alumno marca que se escuchó;
     - «Terminar sin grabar» cierra el ciclo sin verificar.
5. **Resultado:**
   - el resumen, por ejemplo «4 a la primera · 1 con pista · 1 tras la explicación»;
   - el tipo de evidencia y la calibración de «seguro»;
   - cuántos ítems van al repaso;
   - la revisión de cada ítem.

### Puntuación y guardado

- **Puntuación de la etapa** = media de 1 / 0,5 / 0 sobre sus propios ítems. El calentamiento no cuenta para la etapa, aunque sí para el modelo del alumno.
- **Para aprobar** hacen falta la nota (`passScore`) y una producción verificada, como antes.
- **Qué se guarda al terminar:**
  - `recordAttempt`, como antes;
  - `saveCycle`:
    - una respuesta por ítem con la evidencia socrática;
    - una revisión FSRS por concepto con su peor resultado;
    - los totales del día en `learnv-learner-model-v1`;
  - `recordCycleMistakes`: los ítems de elección que necesitaron ayuda pasan a `learnv-review-v1`, con la lección como explicación. Las tarjetas de los demás tipos llegan en 10.4.
- Lo autoevaluado (shadowing sin reconocimiento de voz) no puntúa ni entra en el modelo.

### Piezas nuevas

- **Dominio:**
  - `item-check.ts`: un borrador por tipo y `checkAnswer`;
  - `cycle-session.ts`: reductor de fases, puntuación, `applyEvidence` y `applyCycleToModel`;
  - en `hangul.ts`, `typeJamo` y `eraseJamo` (escritura 두벌식 en pantalla);
  - en `cycle.ts`, `stageInputKind` y el alcance `summary`;
  - en `exercise.ts`, el campo `example` y `helpLocaleOf`.
- **Componentes** (`components/exercises/*`):
  - elección, escucha y par mínimo con radios nativos;
  - texto con `lang`, sin corrector ni autocorrección, y Enter ignorado mientras el IME compone;
  - **teclado coreano en pantalla:** `HangulKeyboard`, extraído de `HangulPage`, que lo sigue usando como imagen;
  - ordenar tocando, con botones para mover y fichas con `aria-pressed`;
  - emparejar con un `<select>` por elemento;
  - encontrar el error;
  - diálogo;
  - shadowing.
- **Vistas del ciclo:** `components/cycle/*` (plan, input, aplicar, resultado y `useStageRecording`).
- **Textos:** `cycle-copy.ts` (es/en/ko), diferido con la página. Los textos fijos en coreano e inglés de la sesión vieja (diálogo de salida, condición del reintento, tramo recomendado, revisión de la grabación) pasan al catálogo.
- **Ayuda contextual** con las fases `plan`, `input`, `items`, `apply` y `result`.
- **Estilos:** `styles/cycle-session.css`, solo con tokens. Sin overrides de tema nuevos ni colores literales.

### Verificación

- **Vitest:** 1.227 pruebas. Nuevas en dominio: corrección por tipo, sesión, evidencia y teclado hangul. Nuevas en jsdom: 8 tipos de ejercicio manejados sin ratón.
- **`tsc`, ESLint y arquitectura** en verde.
- **Build:**
  - JS de arranque 390.624 B (−393 B) y CSS 204.844 B (sin cambio);
  - el ciclo va en su chunk diferido (77,5 KB, 26,2 KB gzip).
- **e2e nuevo**, en los dos temas:
  - plan de 5 minutos, fallo con peldaño visible, acierto con el foco en «Continuar», aplicar escribiendo y resultado;
  - progreso y modelo del alumno guardados;
  - axe sin violaciones serias en el plan, la pista, aplicar y el resultado.
- **Hallazgo previo, fuera de 10.2:** el enlace de marca del chrome de escritorio (`.desktop-brand`, ≥ 900 px) incumple `label-content-name-mismatch`. Su nombre accesible («LearnV · Inicio») no contiene el lema visible. Los tests de rutas pasan axe a 390 px, donde no se ve. El axe del ciclo se limita a `#main-content`.
- **Smoke y red visual (`VISUAL=1`):** 408/408, de las que 2 son las nuevas del ciclo. Las capturas no cambian; `HangulPage` mantiene el mismo marcado del teclado.
- **Dispositivos:** 150/150.

## 10.3 · Contenido, ola A (2026-11-26)

Escucha, escritura y pronunciación, etapas 1–6, en inglés y coreano: 36 etapas con banco propio, de 12 o 13 ítems cada una (434 ítems). Todo el contenido es original; nada procede de exámenes reales. Las etapas 7–22 y las avanzadas siguen con el adaptador.

### Formato

- **Ficheros:** uno por etapa en `src/infrastructure/data/exercises/{en,ko}/{habilidad}-{nn}.ts`, creado con `stageExercises` (`build.ts`) y registrado en `exercises/index.ts`.
- **Integración:** `withExercises` añade a la etapa el banco (`pool`), los conceptos, el input, el origen (`review: automated`) y los cambios de la tarea (enunciado, criterios y `chunks`). Se aplica antes de `connectPracticeStages`, así que el puente espiral usa los criterios nuevos.
- **Escaleras:** una por concepto (pregunta, contraste opcional y explicación). Las opciones de elección llevan cada una su porqué.
- **Escucha:**
  - un guion TTS original sustituye a las preguntas sobre el vídeo y se oye antes de los ítems;
  - durante los ítems puede volver a escucharse («Audio del ciclo»);
  - el vídeo de YouTube pasa a escucha extensiva opcional y sin nota (`.cycle-extensive`);
  - el resumen final se compara con el guion.
- **Escritura:**
  - huecos de conectores, unir frases, cambio de registro, corregir errores típicos de hispanohablantes y traducción en contexto;
  - en inglés: falsos amigos, omisión del sujeto, «since/for», «that/than»;
  - en coreano: 을/를, 은/는 frente a 이/가, -아서 con órdenes, -기 어렵다;
  - la tarea pide chunks, que la app comprueba.
- **Pronunciación:**
  - pares mínimos que distingue la voz del navegador:
    - en inglés: /ɪ/–/iː/, /æ/–/ʌ/, /b/–/v/, consonantes finales y la «e» de «espain»;
    - en coreano: ㅓ/ㅗ, ㅡ/ㅜ y los 받침 ㅁ/ㅇ, ㄴ/ㅇ;
  - acento y entonación, dictado de chunks y shadowing;
  - las tríadas ㄱ/ㅋ/ㄲ siguen aplazadas, y un test lo vigila.

### Cambios en el ciclo

- **Transcripción por ítem:** si se abre la de un ítem antes de resolverlo, ese ítem no puntúa y se avisa. Así se evita leer la respuesta de un dictado.
- **Comas y punto y coma** dentro de una frase ya no invalidan una respuesta escrita: se acepta con la nota «revisa las comas». El punto sí cuenta, y el ítem de «therefore» pide dos oraciones.
- **`ProductionTask.chunks`:** aplicar muestra los bloques que faltan y no verifica la producción sin ellos.
- **Aviso visible en coreano:** «Contenido nuevo sin revisión nativa», en el plan y en el resultado de las etapas con `review: automated`.

### Comprobaciones automáticas

- **`exercise-content.test.ts`** (146 pruebas):
  - mínimos por etapa: 12 ítems, 4 tipos y 3 conceptos usados;
  - ids válidos;
  - escalera en cada ítem, con la explicación al final;
  - pistas que son preguntas de 140 caracteres como máximo y que no contienen ninguna respuesta aceptada (palabra completa en inglés, subcadena en coreano);
  - explicación de 280 caracteres como máximo;
  - ayuda en español en todo, y en inglés en los ítems de inglés;
  - ítems bien formados;
  - cada banco funciona en su etapa real, con el input de escucha.
- **`korean-content-accuracy.test.ts`:**
  - las partículas tras un hueco concuerdan con `hasFinal` (은/는, 이/가, 을/를, 과/와, 아/야, 이에요/예요);
  - 이에요/예요, 습니다 y ㅂ니다 son correctos en todo texto coreano (las transcripciones entre corchetes se excluyen);
  - no hay pares mínimos de tríadas.
- **Corrección manual:** el detector de pistas encontró dos fugas al escribir («first» y «says» en una pista) y una pista que no era pregunta. Las tres están corregidas.

### Auditoría de contenido

`content-audit.ts` audita ahora el banco propio cuando la etapa lo tiene, es decir, lo que muestra el ciclo:
- un enunciado de instrucción solo es plantilla si además se repite el contenido;
- tras la respuesta se cuenta la línea del porqué correcto;
- nada es autoevaluado.

| Medida | 10.0 | 10.3 |
| --- | --- | --- |
| Enunciados plantilla | 1.220 | 1.010 |
| Feedback genérico | 1.253 | 1.085 |
| Ítems débiles | 1.622 (88 %) | 1.406 (68 %) |
| Texto tras cada respuesta (media) | 396 caracteres | 305 caracteres |
| Etapas con 4 o más tipos de ejercicio | 0 | 36 |

- **Las 36 etapas de la ola A:** 0 ítems débiles, 11 caracteres de media tras responder y el banco completo visto en el intento 3, cuando antes era en el 2.
- **Techos del ratchet** bajados a esos valores.

### Presupuesto

- **Arranque:** 390.624 B de JS y 204.844 B de CSS, sin cambios. El regex de bancos de `startup-budget.mjs` cubre `exercises/`.
- **Bancos:** el chunk diferido `practice-tests` pasa de 205 a 367 KB (de 73 a 125 KB gzip).
- **Service worker:** el precache pasa de unos 1.610 a 1.772 KB (de 578 a 630 KB gzip), porque precachea ese chunk para la práctica sin conexión.
- **Pendiente (10.5):** antes de la ola B conviene partir los bancos por habilidad, para que una ruta no descargue los de todas.

### Verificación

- **Vitest:** 1.379 pruebas.
- **`tsc`, ESLint, arquitectura y build** en verde.
- **e2e nuevo** (etapa coreana propia): aviso visible, input con el audio propio y el vídeo opcional, axe sin violaciones serias y audio del ciclo durante los ítems.
- **Smoke y red visual (`VISUAL=1`):** 409/409. Las capturas de rutas no cambian.
- **Dispositivos:** 150/150.

## 10.4 · Adaptación (2026-11-27)

### Tarjetas de error que enseñan

- **`mistakeSource`** (`domain/models/mistake-cards.ts`) convierte cada ítem que necesitó ayuda en una tarjeta de repaso, en su propio modo:

  | Tipo de ítem | Tarjeta de repaso |
  | --- | --- |
  | Elección, escucha y par mínimo | Elección |
  | Hueco, transformación y traducción | Escrita (`cloze`) |
  | Encontrar el error | Escrita, con un hueco en la palabra errónea |
  | Dictado | Dictado |
  | Ordenar | Ordenar |
  | Emparejar, diálogo, describir y shadowing | Sin tarjeta |

- **Qué guarda cada tarjeta:**
  - las preguntas guía de la escalera, como pistas;
  - el porqué de cada opción y la lección en es/en;
  - los conceptos y el tipo de ítem.
- **Compatibilidad** (`learnv-review-v1` sigue en la versión 1):
  - toda tarjeta lleva `options` y `correctIndex`: la respuesta correcta y la equivocada del propio alumno, que el ciclo guarda ahora (`ItemRecord.wrong`, `draftText`);
  - un cliente anterior a 10.4 la lee como tarjeta de elección, así que ni la borra ni la elimina al sincronizar;
  - el normalizador vuelve a elección si un modo no puede ejecutarse (un dictado sin audio, un orden sin bloques) y descarta los conceptos con un formato no válido.
- **Repaso** (`ReviewPage`):
  - el botón «Pedir una pista (n)» muestra las preguntas guía una a una;
  - tras elegir una opción equivocada se ve «Por qué no»;
  - el porqué correcto se une a la explicación;
  - una tarjeta resuelta con pista no cuenta como acierto a la primera.

### Plan diario v2 y `learnv-study-plan-v1`

- **`study-plan.ts`:**
  - la meta diaria (5, 10 o 20 minutos) y la intención «cuándo / dónde», ambas con chips fijos (6 + 6) y sin texto libre;
  - la clave se sincroniza y entra en la copia del dispositivo.
- **Meta:** el ciclo arranca con esa meta y, al empezar, guarda la que se haya elegido.
- **Chips:** los de la intención llegan con la disciplina en 10.6.
- **`buildDailyPlan`:**
  - el ítem «etapa» pasa a «ciclo» de la meta (`minutes = goal`);
  - indica cuántos conceptos se están olvidando y traerá el calentamiento;
  - el repaso pide 5, 10 o 20 tarjetas según la meta.
- **Día mínimo:** `planProgress` devuelve `minimum`, que se cumple con un ciclo de cualquier duración o 10 tarjetas. Home muestra «Día mínimo cumplido» o cómo cumplirlo.

### Test de nivel

- **Escucha** entra en `PLACEMENT_SKILLS` porque es receptiva; escritura y pronunciación siguen sin colocarse.
- **`placementItems`** (`placement-items.ts`):
  - saca los ítems de cada control del banco de la etapa (`stagePool`);
  - la escucha solo usa ítems con audio propio, así que hoy tiene 2 controles: los de la ola A;
  - baraja las opciones con una semilla fija.
- **Transcripción:** abrirla durante una pregunta de escucha la cuenta como fallo.
- **Priors:** `seedFromPlacement` registra cada respuesta como evidencia (1 o 0) en el modelo del alumno, sin revisión de memoria. El test sigue solo desbloqueando.
- **Arranque:** `placement.ts` es parte del bundle de arranque (lo usa la comprobación de desbloqueo). Por eso la selección vive en `placement-items.ts`; si no, el arranque crecía 13,8 KB y se pasaba del presupuesto.

### Verificación

- **Vitest:** 1.395 pruebas.
- **Pruebas nuevas:**
  - tarjetas (ida y vuelta, compatibilidad con clientes antiguos, retorno a elección);
  - `mistakeSource` por tipo;
  - plan v2 (meta, conceptos que se olvidan, día mínimo);
  - plan de estudio;
  - ítems y priors del test de nivel;
  - `draftText`.
- **Build:** JS de arranque 390.983 B (+359) y 129.290 B gzip (+207); CSS sin cambios.
- **e2e nuevo:** tarjeta de error sembrada, con pista y porqué de la opción. Home muestra el ciclo de 10 minutos y la línea del día mínimo.
- **Smoke y red visual (`VISUAL=1`):** 410/410 tras aceptar 40 capturas.
  - Las 40 son Home y `/study/level-test`, en 10 anchos y los dos temas.
  - Los diffs se revisaron: solo hay texto que cambia de sitio (la línea del ciclo, la del día mínimo, y la intro y las reglas del test de nivel con la escucha). No hay cambios de color, borde ni sombra.
- **Dispositivos:** 150/150.

## 10.5 · Contenido, ola B (2026-11-27)

Lectura, gramática y vocabulario, etapas 1–6, en inglés y coreano: 36 etapas con banco propio, de 12 ítems cada una (432 ítems). Con la ola A, las seis habilidades tienen escritas las etapas 1–6 de los dos idiomas (72 etapas). Todo el contenido es original. Las etapas 7–22 y las avanzadas siguen con el adaptador.

### Bancos por idioma (efbd51b)

Antes de la ola B, los bancos se separan del chunk `practice-tests`, como pedía 10.3:

- **Carga:**
  - cada idioma es un chunk diferido (`exercise-bank-en` y `exercise-bank-ko`) que solo se descarga al abrir un ciclo o el test de nivel;
  - `useExerciseBanks` lo carga y muestra un esqueleto mientras tanto;
  - `withExercises` (`exercises/attach.ts`) une el banco a la etapa ya conectada y conserva el puente espiral como tercer criterio.
- **Registro:** `node scripts/exercise-banks.mjs` regenera `exercise-bank-{en,ko}.ts` a partir de los ficheros de etapa. `exercises/index.ts` mantiene todos los bancos a la vez, solo para los tests y la auditoría.
- **Sin conexión:** `build-sw.mjs` precachea los dos chunks de banco.
- **Tests:** dos tests DOM sembraban el idioma como cadena JSON, que la app no lee, y dependían del orden de ejecución. Ahora lo guardan como texto plano.

### Contenido

- **Lectura:**
  - en inglés: avisos (obligación y plazos), correos (propósito y siguiente paso), tablas con condiciones, idea principal y paráfrasis, referencia (this, which, pronombres) e inferencia prudente;
  - en coreano: carteles (petición frente a prohibición), mensajes con cambio de plan (대신, 아니라), anuncios con condición (-(으)면), horarios contra condiciones, relación entre hablantes por su forma de hablar, y avisos formales (만, 까지, -(으)십시오).
- **Gramática:**
  - en inglés: presente simple frente a continuo y verbos de estado, pasado frente a present perfect, artículos, incontables y cuantificadores, comparativos y modales de obligación y prohibición, con los errores típicos de hispanohablantes;
  - en coreano: 이에요/예요 y 아니에요, 은/는 frente a 이/가 (la respuesta a 누가), 을/를 y 좋아하다 frente a 좋다, 에 frente a 에서 (destino, existencia, acción y origen), -아요/어요 con contracciones y 하다, y -았/었어요 con su concordancia temporal.
- **Vocabulario:**
  - en inglés: make, do y take, falsos amigos, sufijos y familias de palabras, phrasal verbs, verbos de cita y registro académico, y causa y efecto;
  - en coreano: saludos según la situación (가세요 frente a 계세요, 잘 먹겠습니다 frente a 잘 먹었습니다), parentesco según quien habla (형, 오빠, 누나, 언니; 고모 frente a 이모), colocaciones del día (이를 닦다, 모자를 쓰다), contadores de comida, posiciones y direcciones, y transporte (타다, 내리다, 갈아타다 con sus partículas).
- **Tipos por etapa:** 6 o 7; todas incluyen hueco escrito, transformación o traducción, y encontrar el error.

### `HangulPage`: pares mínimos de vocales

- **Ejercicio:** en la sección de vocales, «Escucha la diferencia» reproduce una palabra de cada par y el alumno elige la que ha oído.
  - 6 pares: 어/오, 어/으, 으/우, 거기/고기, 글/굴 y 서다/소다;
  - un texto breve describe la posición de los labios en cada vocal;
  - el resultado se registra como práctica de pronunciación (`hangul-vowel-pairs`).
- **Sin voz coreana:** el ejercicio no se muestra, porque solo se puede oír; la nota de arriba ya avisa de la falta de voz. Por eso las capturas de la red visual (Chromium sin voz) no cambian.
- **Test jsdom** (`HangulPage.dom.test.tsx`): ronda completa por voz simulada, la respuesta correcta tras un fallo y la ausencia sin voz.

### Comprobaciones automáticas

- **`exercise-content.test.ts`** (295 pruebas): la prueba de cobertura exige ahora las seis habilidades, etapas 1–6, en los dos idiomas.
- **`korean-content-accuracy.test.ts`:** los errores escritos a propósito ya no cuentan:
  - en elección se revisa la opción correcta, y en un diálogo, las respuestas buenas;
  - en «encuentra el error» se revisa la frase ya corregida.
  - Así el ítem que enseña «아니예요» como error no hace fallar la comprobación.
- **Corrección manual:** la auditoría marcó un ítem de inglés con el mismo porqué en sus dos opciones incorrectas. Ya tiene uno propio para cada una.

### Auditoría de contenido

| Medida | 10.0 | 10.3 | 10.5 |
| --- | --- | --- | --- |
| Enunciados plantilla | 1.220 | 1.010 | 894 |
| Feedback genérico | 1.253 | 1.085 | 916 |
| Ítems débiles | 1.622 (88 %) | 1.406 (68 %) | 1.216 (54 %) |
| Texto tras cada respuesta (media) | 396 caracteres | 305 caracteres | 242 caracteres |
| Etapas con 4 o más tipos de ejercicio | 0 | 36 | 72 |

- **Las 36 etapas de la ola B:** 0 enunciados plantilla, 0 feedback genérico, 0 ítems débiles, 8 caracteres de media tras responder, 6 o 7 tipos por etapa, y el banco completo visto en el intento 3.
- **Techos del ratchet** bajados a esos valores.

### Presupuesto

- **Arranque:** 390.973 B de JS (129.271 B gzip) y 204.844 B de CSS, sin cambios. Ningún banco entra en el arranque.
- **Chunks diferidos:**

  | Chunk | 10.3 | 10.5 |
  | --- | --- | --- |
  | `practice-tests` | 367 KB (125 KB gzip) | 205 KB (73 KB gzip) |
  | `exercise-bank-en` | — | 180 KB (57 KB gzip) |
  | `exercise-bank-ko` | — | 113 KB (34 KB gzip) |

  Una sesión de práctica descarga `practice-tests` y el banco de su idioma: 385 KB en inglés o 318 KB en coreano, frente a lo que habría pesado un único chunk con los dos.
- **Service worker:** el precache pasa de 1.772 a 1.962 KB (de 630 a 692 KB gzip), por el contenido nuevo; son 96 ficheros.

### Verificación

- **Vitest:** 1.542 pruebas, entre ellas el test jsdom de los pares mínimos.
- **`tsc`, ESLint, arquitectura y build** en verde.
- **e2e:** el recorrido del ciclo socrático usaba `en-reading-01`, que ahora tiene ítems escritos. Pasa a `en-reading-07`, que sigue con el adaptador (solo elección), desbloqueada con un test de nivel sembrado.
- **Smoke y red visual (`VISUAL=1`):** 410/410. Las capturas no cambian.
- **Dispositivos:** 150/150.

## 10.6 · Motivación y disciplina (2026-11-28)

### Disciplina

- **Intención «cuándo y dónde»** (`StudyIntention`, en el plan de hoy de Inicio):
  - dos filas de chips fijos, sin texto libre;
  - la frase resultante («Al salir de clase, en la biblioteca: 10 minutos de práctica.») aparece en el plan y en la notificación del recordatorio.
- **Recordatorio:** el programador (`ReminderScheduler`) se carga diferido cuando el navegador está libre, y el texto con la intención llega con un import propio.
- **Revisión semanal** (`weeklyReview`, en `WeeklySummaryCard`):
  - ciclos y aciertos a la primera frente a la semana anterior, desde los totales diarios del modelo del alumno;
  - conceptos dominados y que se están olvidando;
  - la intención con los días de práctica de la semana;
  - una pregunta de reflexión, la misma toda la semana.
- **Reflexión al cerrar el ciclo** (`conceptToRevisit`): «Para mañana: empieza por…» con el concepto que más ayuda necesitó (las explicaciones pesan más que las pistas), o «todo salió a la primera».
- **Módulos:** `useStudyPlan` tiene módulo propio y `CYCLE_GOALS` vive en `cycle-goal.ts`, para que el plan de estudio no arrastre el constructor del ciclo a los chunks de Inicio.

### Mapa de dominio

- **`mastery-map.ts`:** cada concepto visto, por habilidad y en el orden de la ruta, con estado, aciertos a la primera de las últimas 10, días desde la última práctica, recuerdo y nivel de evidencia:

  | Estado | Criterio |
  | --- | --- |
  | Dominado | 8 de 10 a la primera (con 6 o más) y recuerdo ≥ 0,9 |
  | Se está olvidando | recuerdo < 0,8 |
  | En progreso | el resto de lo practicado |
  | Siguiente | conceptos de la próxima etapa abierta de cada habilidad |

  Los conceptos de etapas aún cerradas no aparecen.
- **Etiquetas:** `concept-labels.ts` nombra los 219 conceptos de los bancos (es/en en inglés, es en coreano). Un test exige que cada concepto tenga etiqueta y que no sobre ninguna. Las etapas sin banco propio entrenan un concepto por habilidad, que se muestra como «práctica general».
- **Colisión corregida:** `en:linking` significaba dos cosas (enlazar sonidos en pronunciación y conectar ideas en escritura). El de escritura pasa a `en:linking-ideas`.
- **`MasteryMap`** (diferido, en `/study/english` y `/study/korean`): tabla de texto por habilidad, nunca solo color.
- **«Repasar lo que se olvida»:** abre `/tests/<idioma>/<etapa>?focus=fading` en la etapa abierta con más conceptos que se olvidan. `buildCycle` acepta `focus`: elige primero los ítems de esos conceptos y mantiene la duración del ciclo.
- **`LearningAnalysisPanel`:** muestra los conceptos dominados y los que se olvidan, con enlaces a los dos mapas.

### Misiones

- **`missions.ts`** (dominio) con comprobaciones deterministas:
  - longitud en palabras o caracteres;
  - saludo al principio y despedida al final;
  - una pregunta;
  - expresiones de la misión (palabras completas en inglés, dentro de la palabra en coreano);
  - registro (palabras informales prohibidas o, en coreano, una terminación cortés obligatoria);
  - comprensión del aviso.
- **12 misiones originales**, 6 por idioma: un correo a una profesora, presentarse, describir una ilustración (con texto alternativo), entender un aviso y responder, y un correo a la oficina internacional. Universidades y personas son ficticias. Cada respuesta modelo pasa sus propias comprobaciones, y los textos coreanos entran en `korean-content-accuracy.test.ts`.
- **Comprobar:** cada comprobación que falla recibe una pregunta guía, nunca la corrección. El modelo aparece tras el primer intento.
- **Al cumplirse:** sello con fecha (`learnv-missions-v1`, sincronizado, con la primera fecha al fusionar), celebración y una práctica de escritura en el diario.
- **Borradores:** `learnv-mission-drafts-v1` entra en `DRAFT_KEYS`, así que queda en el dispositivo salvo sincronización de borradores.
- **Rutas** `/study/missions` y `/study/missions/:missionId`, con una entrada diferida en `/study`. La lista empieza por «Siguiente misión», la primera sin sello.
- **Pendiente (10.7):** la ayuda opcional de la IA en las misiones llega con la historia 63.

### Retos

- **`challenges.ts`:**
  - un reto semanal de lunes a domingo, el mismo para todos esa semana: 6 tipos (días con práctica, ciclos, aciertos a la primera, repasos, misiones);
  - un reto de temporada mientras dura una fiesta coreana del calendario cultural: 3 prácticas de coreano en esos días;
  - el progreso sale solo de la evidencia guardada.
- **`learnv-challenges-v1`:** guarda cada reto cumplido una vez, con su fecha. Se sincroniza y conserva la primera fecha.
- **Recompensas:** tres pegatinas nuevas (reto de la semana, cuatro semanas sin necesidad de ser seguidas, reto de temporada). Llegan como sorpresa y nunca se pierden.
- **Pendiente (decisión del responsable):** las «cubiertas del diario». No se han hecho hasta confirmar que encajan en DESIGN.md.

### Compañero

- **Ilustración:** un marcapáginas con la flor del tulipán de la marca, en seis poses: en reposo, concentrado, anima, orgulloso, descansando y curioso.
  - `scripts/companion-art.mjs` genera `public/illustrations/companion/*.svg` desde `brand-tulip.ts`, como el favicon.
  - El test de la marca comprueba que las poses usan la misma flor.
  - El test de paleta limita el conjunto a 8 colores.
  - Sin texto en el dibujo; se ve bien en los dos temas.
- **`companionState`** (puro) da la pose y la clave del mensaje según el lugar:
  - en Inicio: plan hecho, conceptos que se olvidan, práctica de hoy;
  - durante los ítems: curioso con una pregunta guía abierta;
  - en el resultado: aciertos a la primera;
  - en el mapa: lo que se olvida o crece.
- **Mensajes:** elogian el proceso, sin culpa ni «¡Genial!».
- **Dónde aparece:**
  - en Inicio, la tarjeta `MotivationCard` (diferida, con altura reservada) reúne compañero, reto semanal, reto de temporada o el próximo, y el consejo del día (`pickOfTheDay`);
  - también en el ciclo, en el resultado y en el mapa.
- **Movimiento reducido:** la pose aparece con un pequeño salto solo con `prefers-reduced-motion: no-preference`; si no, simplemente cambia.

### Presupuesto

- **Arranque:** 391.457 B de JS (129.688 B gzip) frente a 390.973 B (129.271 B) en 10.5; quedan 312 B gzip de margen.
  - El programador del recordatorio sale del arranque, lo que compensa en parte la ruta nueva, la tarjeta de Inicio y las listas de dependencias de los chunks nuevos.
  - Al diferirlo, Rolldown separa su runtime y el «preload helper» de Vite en dos chunks auxiliares sin mapa. `startup-budget.mjs` los cuenta pero no busca fuentes en ellos; cualquier otro chunk sin mapa sigue fallando.
- **CSS de arranque:** sin cambios (204.844 B).
- **Chunks diferidos nuevos:**

  | Chunk | Tamaño |
  | --- | --- |
  | `motivation-copy` | 17,5 KB |
  | `missions` | 16,6 KB |
  | `concept-labels` | 12,8 KB |
  | `MissionsPage` | 7,2 KB |
  | `MasteryMap` | 5,5 KB |
  | `MotivationCard` | 5,5 KB |
  | `useMissions` | 3,1 KB |
  | `Companion` | 1,1 KB + 0,6 KB de CSS |

- **Service worker:** el precache pasa de 1.962 a 2.015 KB (de 692 a 714 KB gzip); son 112 ficheros.

### Verificación

- **Vitest:** 1.579 pruebas.
- **Pruebas nuevas:**
  - dominio: mapa de dominio, retos, compañero, revisión semanal, misiones y concepto a repasar;
  - fusión al sincronizar de sellos y retos;
  - ciclo enfocado con `focus` en bancos reales;
  - etiquetas de concepto (todas y ninguna sobrante);
  - las 12 misiones pasan sus propias comprobaciones;
  - tests jsdom de la intención, el mapa, las misiones y la tarjeta de Inicio;
  - presupuesto con los chunks auxiliares del empaquetador;
  - la flor del compañero sale de la marca.
- **`tsc`, ESLint, arquitectura y build** en verde.
- **e2e nuevo:** una misión que falla con una pregunta guía y luego queda sellada, con axe sin violaciones serias.
- **Smoke y red visual (`VISUAL=1`):** 436/436.
  - `/study/missions` entra en la matriz de rutas (20 capturas nuevas).
  - Se revisaron y aceptaron las capturas de `/`, `/study`, `/study/english`, `/study/korean` y `/profile`. Solo cambia el contenido nuevo: intención plegada en el plan, tarjeta del compañero y retos, entrada de misiones, mapa de dominio, revisión semanal y contador de 19 pegatinas.
  - La revisión encontró tres defectos, ya corregidos: los chips de intención abiertos por defecto alargaban el plan en móvil, el borde discontinuo rodeaba toda la caja en vez de solo la parte superior, y los recuentos repetían «0 …».
- **Dispositivos:** 160/160.
  - La primera pasada encontró los `summary` del mapa por debajo de 24 px y las herramientas flotantes sobre la primera tarjeta de misiones en móvil.
  - Correcciones: relleno en los `summary` y el botón corto «Siguiente misión» como primera acción.

## 10.7 · Historia 63: tutor socrático (2026-11-28)

Informe completo en `docs/QA-STORY-63.md`.

- **Escalera fija** (`socratic-writing.ts`):
  - tres preguntas (abierta, localizar, regla) sobre el punto más débil de la escritura o la voz;
  - funciona sin cuenta en el ciclo (escritura y voz) y en el laboratorio de escritura.
- **Tutor con IA** (`POST /api/v1/feedback/tutor`):
  - una pregunta por turno, hasta 4 respuestas y una pregunta de cierre;
  - el diálogo, como datos, dentro de `<dialogue>`;
  - `escapeTags()` también en los prompts de la Fase 8;
  - `leaksAnswer()` rechaza y reembolsa los turnos que regalan texto;
  - esfuerzo `AI_TUTOR_EFFORT=low`;
  - la misma cuota diaria que los comentarios;
  - versión de consentimiento `2026-11-28`.
- **Cliente:**
  - `useSocraticTutor` y `SocraticTutorPanel`, diferidos, en el ciclo, el laboratorio y las misiones;
  - el diálogo solo vive en el estado del componente;
  - el bloque de consentimiento es ahora `AiConsent`, compartido con `AiFeedbackPanel`.
- **Arranque:** 391.504 B de JS (129.708 B gzip), +20 B gzip por la versión de consentimiento y el método nuevo del cliente de API; quedan 292 B gzip de margen. El chunk diferido `SocraticTutorPanel` pesa 19,8 KB (8,0 KB gzip).
- **Verificación:**
  - Vitest: 1.597 pruebas (21 de la API de feedback);
  - `tsc` (web y API), ESLint, arquitectura, bundle de la API y build;
  - smoke y red visual (`VISUAL=1`): 436/436, sin capturas nuevas (el panel solo aparece con texto escrito);
  - dispositivos: 160/160.
- **Pendiente:** decisión del responsable sobre una cuota separada para el tutor, y evaluación adversa real con el proveedor (con permiso, porque cuesta dinero).

## 10.8 · Historia 64: barras de scroll y cursor del diario (2026-11-29)

Informe completo en `docs/QA-STORY-64.md`.

- **Barras:** `scrollbars.css` (diferida):
  - el pulgar es `--fg` al 55 % sobre una pista transparente, con contraste de al menos 3:1 en los tres perfiles de tema;
  - barras finas en los contenedores internos;
  - alternativa WebKit dentro de `@supports not`;
  - las del sistema con `forced-colors`;
  - un test impide ocultar barras.
- **Cursor del diario:**
  - seis estados SVG a partir del tulipán de la marca, con colores de los tokens que siguen al tema;
  - una capa decorativa: halo y destello, `pointer-events: none`, `--z-cursor: 600`;
  - los campos de texto conservan el cursor del sistema;
  - puerta `cursorPlan`: el ajuste `cursor` (por defecto activado, solo en el dispositivo), los efectos visuales, un puntero fino y que se pueda posar, y ni movimiento reducido ni colores forzados;
  - casilla «Cursor del diario» en Perfil > Efectos.
- **Carga:** `IdleEnhancements` (antes `ReminderScheduler`) monta el recordatorio, carga las barras y, en dispositivos que pueden mostrarlo, el módulo del cursor, que sigue el ajuste con `watchCursor`.
- **Corrección de la Fase 10.6 y la 10.7:** los chunks diferidos de pantallas precacheadas (`MotivationCard`, `MissionsEntry`, `MasteryMap`, `SocraticTutorPanel`) no estaban en el precache y fallaban sin conexión en la primera visita. Ya están, y la prueba sin conexión los cubre.
- **Arranque:** 391.614 B de JS (129.762 B gzip, quedan 238 B) y CSS +5 B gzip por el token. Importar el store de efectos directamente desde el módulo del cursor separaba `milestones` en un chunk de arranque propio (unos 250 B); se importa a través de `celebrate.ts`.
- **Verificación:**
  - Vitest: 1.613 pruebas;
  - `tsc`, ESLint, arquitectura y build;
  - smoke y red visual: 439/439, con 20 capturas de `/profile` revisadas y aceptadas;
  - dispositivos: 170/170.
- **Pendiente de revisión manual:** las barras en Safari de escritorio y la nitidez del cursor en pantallas de alta densidad.


## 10.9 · Cierre: «Cómo aprendes», Lighthouse y auditoría (2026-11-29)

### Panel «Cómo aprendes» (aa7a0f6, 66f7454)

- **Dónde:** en el cajón de apoyo de Estudiar, junto al análisis de resultados. Es un chunk diferido de unos 9 KB (3,9 KB gzip) y se precachea con la pantalla.
- **Qué mide**, con las definiciones de 10.0 (el detalle está en `docs/LEARNING-METHOD.md`):
  - acierto a la primera y uso de pistas por semana en las 6 últimas, en una tabla de texto;
  - pistas de esta semana frente a la anterior;
  - minutos de práctica (`dailySeconds` del journey);
  - retención diferida: repasos de conceptos hechos 6 días o más después del anterior que se recordaron («bien» o «fácil»);
  - calibración: acierto a la primera cuando se marcó «seguro» frente a cuando se marcó «dudando». Se interpreta en lenguaje llano a partir de 5 respuestas por lado.
- **Datos:**
  - los totales diarios del modelo del alumno ganan siete recuentos opcionales (`hinted`, `sure`, `sureRight`, `unsure`, `unsureRight`, `delayed`, `delayedKept`), que escribe `applyCycleToModel`;
  - los días que guardaron clientes antiguos se leen como cero;
  - la sincronización los suma como los demás totales diarios;
  - la copia del dispositivo los incluye.
- **Sin telemetría:** `learningInsights()` es una función pura que se calcula en el dispositivo.
- **Problemas encontrados en la revisión y corregidos en 66f7454:**
  - **Entre 280 y 420 px la tabla se desplazaba en horizontal dentro de un contenedor sin ningún elemento enfocable**, así que no se podía alcanzar con el teclado.
    - Ahora, por debajo de `sm`, los ciclos y los minutos se pliegan bajo la semana («20 min · 2 ciclos»).
    - La barra, que solo repite la cifra, desaparece.
    - Un smoke abre el cajón a 280 y 1280 px en los dos temas y pasa axe.
  - **La línea de privacidad decía «no se envía a ningún sitio»**, pero el modelo del alumno viaja con la sincronización opcional de la cuenta. Ahora dice: sin telemetría; solo sale del dispositivo en la copia de seguridad o, si se activa, en la sincronización cifrada.

### Lighthouse puntual

**A/B en la misma sesión:** la build de 9.7 (feb2b70) frente a la actual, en móvil, mediana de 5 pasadas.

| Ruta | Puntuación 9.7 | Puntuación 10.9 | LCP 9.7 | LCP 10.9 | Bytes 9.7 | Bytes 10.9 | Peticiones 9.7 | Peticiones 10.9 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | 63 | 71 | 3,32 s | 3,74 s | 278 KB | 293 KB | 58 | 80 |
| `/study/korean` | 81 | 74 | 3,79 s | 4,89 s | 350 KB | 477 KB | 41 | 64 |
| `/tests/en/en-reading-01` | 83 | 77 | 3,95 s | 4,70 s | 365 KB | 416 KB | 43 | 69 |
| `/profile` | 90 | 85 | 3,19 s | 3,80 s | 270 KB | 313 KB | 48 | 61 |

- **CLS:** 0 en todas las rutas.
- **La puntuación de Home oscila con el TBT:** la build de 9.7 dio 1.293 ms en esta tanda, frente a entre 623 y 1.008 ms en otras. El LCP es la cifra estable.
- **El LCP empeora en todas las rutas**, entre 0,42 y 1,10 s.
- **Por qué no se compara con 10.0:** sus cifras (67/81/81/90) se midieron otro día, así que la comparación válida es esta.

**Diagnóstico:**
- **El LCP de Home es la ilustración de la portada** (`reader.svg`, con `fetchpriority="high"`).
- **En Chrome real con la CPU 4 veces más lenta, el LCP observado apenas cambia:** mediana de 968 ms en 9.7 y de 1.008 ms ahora.
- **Lantern, la simulación de Lighthouse, cuenta las peticiones que salen antes del LCP.** En Home eran 40 en 9.7 y ahora son 74.
  - Son las islas de la Fase 10: el compañero y los retos, los recorridos, las barras y el cursor.
  - A ellas se suman los módulos compartidos que Rolldown separa en chunks pequeños.
  - En el preview HTTP/1.1, con 6 conexiones, la imagen esperaba en cola detrás de ellas.
- **Ya existía antes:** una tarea de estilo y layout de 0,5–0,6 s antes del primer pintado. También aparece en la build de 9.7.

**Arreglo aplicado (7a62571):**
- `afterHeroPaint()` ejecuta una función cuando han cargado las imágenes con `fetchpriority="high"` (o tras 2,5 s como máximo) y el navegador está libre.
- Home monta con ella la isla del compañero. Conserva la altura reservada, que ahora va marcada como pendiente para las capturas.
- El shell arranca con ella los recorridos y las extras que esperan al navegador libre.
- Resultado en Home (mediana de 5):

  | Medida | Antes del arreglo | Después |
  | --- | --- | --- |
  | Puntuación | 60 | 65–71 |
  | LCP | 4,15 s | 3,74 s |
  | Bytes | 335 KB | 293 KB |

**Causas pendientes:**
- **`MasteryMap` carga el banco completo del idioma solo para listar los conceptos de cada etapa:** 113 KB (34 KB gzip) en coreano y 180 KB (57 KB gzip) en inglés.
  - Un índice etapa → conceptos, comprobado por test contra los bancos, lo evitaría.
  - Explica la mayor subida, la de `/study/korean`.
- **El ciclo carga el banco completo de su idioma para una sola etapa.** Hay que partir los bancos por etapa o por habilidad, como ya apuntaba el pendiente de 10.5.
- **Agrupar en un chunk los módulos compartidos pequeños.**
- **Perfilar la tarea de estilo previa al primer pintado.**

**Presupuestos al cierre:**
- **JS de arranque:** 392.068 B (129.932 B gzip) de 400.000 / 130.000. Quedan **68 B gzip**, así que cualquier añadido al arranque romperá el build.
- **CSS de arranque:** 204.859 B (40.989 B gzip) de 205.000 / 41.400.
- **Service worker:** 127 ficheros precacheados.

### Auditoría de cierre (impeccable `audit`): 15/20, Good

| # | Dimensión | 9.7 | 10.9 | Hallazgo clave |
| --- | --- | --- | --- | --- |
| 1 | Accesibilidad | 4 | 4 | axe con contraste: 0 violaciones serias en todas las rutas y en los estados nuevos (ciclo, tutor, panel), en los dos temas. |
| 2 | Rendimiento | 3 | **2** | LCP peor en las 4 rutas (A/B de arriba). Las causas están localizadas pero sin arreglar. |
| 3 | Temas | 2 | 2 | Los ratchets siguen en 301/51 y hay 1.014 colores literales. Lo nuevo usa tokens. |
| 4 | Responsive | 4 | 4 | Matriz de dispositivos 170/170. El panel cabe desde 280 px. El cursor se apaga en pantallas táctiles. |
| 5 | Integridad | 3 | 3 | Detector: 1.627 avisos (+6), verificados abajo. Lo nuevo usa primitivas, tokens y `AppIcon`. |

- **No se alcanza el objetivo de 18/20:** la nota baja un punto por el rendimiento.
- **Hallazgos:**

  | Prioridad | Hallazgos |
  | --- | --- |
  | P0 | Ninguno. |
  | P1 | El LCP. |
  | P2 | Margen de JS de arranque; overrides de tema; tabla del panel con scroll lateral sin acceso por teclado (corregida en esta pasada). |
  | P3 | Paleta de respaldo del cursor (`#241a24`, `#b86bd2`) distinta de DESIGN.md (`journal-ink`, `orchid-tulip`); radio asimétrico del bocadillo del compañero, fuera de escala. |

- **Detector:** los 4 colores nuevos son el fixture del test del cursor y su paleta de respaldo; los 2 radios son el bocadillo.
- **Informe completo:** `.impeccable/audit/2026-11-29T21-14-48Z__src.md` (local).
- **Siguiente trabajo recomendado:**
  1. `$impeccable optimize`: índice de conceptos, bancos por etapa, chunks compartidos y margen de arranque.
  2. `$impeccable polish`: overrides de tema y los dos P3.

### Verificación de 10.9

- **Vitest:** 1.621 pruebas en 146 ficheros. Las nuevas cubren `learningInsights`, el panel en jsdom y `afterHeroPaint`.
- **Comprobaciones estáticas:** `tsc` (web y API), ESLint, arquitectura y build con presupuestos.
- **Smoke y red visual (`VISUAL=1`):** 443/443, de las que 4 son nuevas para el panel.
  - Ninguna captura cambia: el cajón está cerrado en las capturas y la altura reservada de la isla de Home no se mueve.
- **Dispositivos:** 170/170.

## Cierre de la Fase 10

### Etapas

| Etapa | Contenido | Commits |
| --- | --- | --- |
| 10.0 | Línea base, método y auditoría de contenido | 37cfa41, cd6a0ee |
| 10.1 | Ítems, corrección tolerante, escalera socrática, modelo del alumno, selección adaptativa y ciclos; arreglo de la pronunciación avanzada | a118264, d2fab90, 3b09e7b, f4e82cd, f98ef02 |
| 10.2 | El ciclo de práctica sustituye a la sesión de test | 68d3280, 5837e2f, d56198c |
| 10.3 | Ola A: escucha, escritura y pronunciación, etapas 1–6 | 9e36ddf, a287ad8, 454ea9a |
| 10.4 | Tarjetas de error que enseñan, plan diario v2 y escucha en el test de nivel | 1c7a23c, 460275c |
| 10.5 | Ola B: lectura, gramática y vocabulario, etapas 1–6; pares mínimos de vocales | efbd51b, f5ce644, 2832b67, 628e5fb |
| 10.6 | Disciplina, mapa de dominio, misiones, retos y compañero | 19173c2, 2c2eb18, cd34d7a |
| 10.7 | Historia 63: tutor socrático con IA opcional | 06f29a6, 2b95890, 6441c6c |
| 10.8 | Historia 64: barras de scroll y cursor del diario | 0cd79ac, 9501e5c, e642722 |
| 10.9 | «Cómo aprendes», Lighthouse, auditoría e informe | aa7a0f6, 7a62571, 66f7454 y este informe |

### Contenido: antes y después (`node scripts/content-audit.mjs`)

| Medida | 10.0 | Cierre |
| --- | --- | --- |
| Ítems puntuables | 1.836 | 2.270 |
| Enunciados plantilla | 1.220 (66 %) | 894 (39 %) |
| Feedback genérico | 1.253 (68 %) | 916 (40 %) |
| Ítems débiles | 1.622 (88 %) | 1.216 (54 %) |
| Etapas con un solo tipo de ejercicio | 300 | 228 |
| Etapas en las que el segundo intento ya repite todo | 300 | 228 (en las otras 72 ocurre en el tercero) |
| Texto tras cada respuesta (media) | 396 caracteres | 242 caracteres |
| Casillas autoevaluadas | 900 | 684 |

- **Las 72 etapas escritas** (1–6 de cada habilidad, en los dos idiomas) tienen 4 tipos de ejercicio o más, un porqué por opción y una escalera por ítem.
- **Las etapas 7–22 y las avanzadas** funcionan con el adaptador y concentran la mayor parte de los ítems débiles.

### Presupuestos de toda la fase

| Presupuesto | 10.0 | Cierre | Diferencia |
| --- | --- | --- | --- |
| JS de arranque | 391.017 B (129.214 gzip) | 392.068 B (129.932 gzip) | +718 B gzip en nueve etapas |
| CSS de arranque | 204.844 B (40.984 gzip) | 204.859 B (40.989 gzip) | +5 B gzip |

Todo lo demás se carga diferido y queda precacheado: bancos, ciclo, compañero, misiones, tutor, cursor, barras y panel.

### Pendiente del responsable

- **Rama:** `feature/phase10-learning-reform` no está subida, igual que el resto de la Fase 10.
- **Tutor de IA:**
  - decidir si su cuota es separada o compartida con los comentarios de la Fase 8 (hoy es compartida);
  - autorizar la evaluación adversa real con el proveedor, que cuesta dinero.
- **Diseño:** las «cubiertas del diario» de los retos siguen sin hacer hasta confirmar que encajan en DESIGN.md.
- **Medición:** un piloto voluntario con 3–5 alumnos. Es la única forma honesta de comparar la eficacia antes y después, porque los datos no salen del dispositivo.
- **Revisión manual:**
  - barras de scroll en Safari de escritorio;
  - nitidez del cursor en pantallas de alta densidad;
  - VoiceOver real sobre el ciclo y el panel.
- **Lanzamiento:** el fichero VERSION y la protección de `main`, como en las fases anteriores.

### Aplazado

- **Contenido:** reescritura de las etapas 7–22 y de las avanzadas; contenido generado por IA.
- **Coreano:** las tríadas de consonantes (ㄱ/ㅋ/ㄲ), hasta tener grabaciones nativas.
- **Pronunciación:** puntuación por fonema.
- **Motivación:** compañero animado, rankings y funciones sociales.
- **Rendimiento:** los arreglos de LCP de la sección anterior: índice de conceptos, bancos por etapa, chunks compartidos y margen de arranque.

## Seguimiento: optimización de carga (2026-11-30)

Ejecutado el «Siguiente trabajo recomendado» de la auditoría de 10.9. El detalle está en `docs/AUDITORIA-INTEGRAL.md`, sección 2.

- **Bancos de ejercicios:** se cargan por etapa (72 chunks de 3–6 KB, precacheados).
- **Mapa de dominio:** lee un índice generado de conceptos (6 KB) en lugar de un banco entero.
- **Isla diferida:** recibe el precargador de rutas, el favicon dinámico y la palabra secreta, y espera al primer pintado.
- **Arranque:** 386.140 B (127.010 B gzip) en 5 chunks estáticos, frente a 11; vuelven a quedar unos 3 KB gzip de margen.
- **LCP frente a 9.7**, mediana de 5 en la misma tanda:

  | Ruta | Cierre 10.9 | Ahora |
  | --- | --- | --- |
  | `/` | +0,42 s | +0,15 s |
  | `/study/korean` | +1,10 s | +0,43 s |
  | `/tests/en/en-reading-01` | +0,75 s | +0,62 s |
  | `/profile` | +0,61 s | +0,30 s |

- **Tarea larga previa al primer pintado:** es el primer layout del navegador con las cachés de texto en frío (unos 300 ms con CPU 4×, 1,2 ms en régimen). No depende del CSS de la app.
- **Auditoría de diseño:** vuelve a 16/20, con rendimiento en 3.
- **Verificación:** Vitest 1.627; smoke y red visual 443/443; dispositivos 170/170.
