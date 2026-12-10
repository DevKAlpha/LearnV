# Método de aprendizaje de idiomas (Fase 10)

Este documento es el contrato pedagógico de la práctica de inglés y coreano. Cada actividad nueva y cada reescritura de contenido debe poder justificarse con una fila de la tabla de principios. Si no se puede, sobra.

## Por qué se reforma

La auditoría de contenido de 10.0 (`node scripts/content-audit.mjs`, cifras en `docs/QA-PHASE-10.md`) mide el problema:

- **Formato y banco:** las 300 etapas usan un único formato, opción múltiple de 4, y en el segundo intento el alumno ya ha visto todo el banco de la etapa.
- **Ítems débiles:** el 88 % lo son. El enunciado es una plantilla repetida en muchas etapas, el feedback de las opciones incorrectas es el mismo texto para todas, o ambas cosas.
- **Muros de texto:** tras cada respuesta aparecen unos 400 caracteres.
- **Autoevaluación:** la producción se verifica con casillas que marca el propio alumno (900 casillas en total).

Practicar así cansa y enseña poco: el alumno reconoce respuestas, no las produce, y no sabe por qué se equivocó.

## Principios y cómo se aplican

| Principio | Qué hacemos | Qué evitamos |
| --- | --- | --- |
| Práctica de recuperación (Roediger y Karpicke) | Cada ciclo empieza recuperando de memoria lo que toca repasar. Escribir la respuesta va antes que elegirla. | Releer la lección como si fuera estudiar. |
| Espaciado (FSRS) | Cada concepto tiene su propia memoria FSRS. Lo que se está olvidando vuelve al calentamiento. | Repasar todo cada día o nunca. |
| Intercalado (Rohrer) | Se mezclan formas que se confunden: present perfect y past simple, 은/는 y 이/가, 에 y 에서. | Bloques de 10 ítems iguales seguidos. |
| Dificultad deseable | Se eligen ítems con una probabilidad de acierto de entre 0,75 y 0,92. La regla del 85 % (Wilson y otros, 2019) es una guía, no una ley. Si fallas dos veces, el formato baja un escalón; si aciertas tres, sube. | Sesiones demasiado fáciles, que aburren, o imposibles, que frustran. |
| Generación y output forzado (Swain) | Cloze escrito, transformar, traducir en contexto y producir. Todo ciclo termina usando lo aprendido. | Ciclos que solo piden reconocer. |
| Noticing (Schmidt) | Un paso de contraste («¿qué cambia entre estas dos frases?»). La forma se resalta solo después de un primer intento sin ayuda. | Dar la regla antes de que el alumno la necesite. |
| Input comprensible, i+1 (Krashen) | Textos y audios un poco por encima del nivel medido del alumno, cortos y con sentido. | Material muy por encima del nivel, o tan fácil que no aporta nada. |
| Interacción y negociación del significado (Long) | Diálogos ramificados con frases de reparación: pedir que repitan, aclarar, comprobar. | Diálogos de una sola respuesta correcta. |
| Feedback correctivo: provocar antes que reformular (Lyster y Ranta) | La escalera socrática hace que el alumno encuentre y produzca la respuesta. | Mostrar la respuesta correcta al primer fallo. |
| Autoexplicación (Chi) | A veces, tras un acierto: «¿por qué funciona?». | Aciertos por intuición que nunca se consolidan. |
| Codificación dual (Paivio) | Describir escenas con las ilustraciones del diario; audio junto al texto. | Decoración que no lleva información. |
| Bloques léxicos (Lewis) | Se aprenden y se piden chunks completos («I've been studying Korean for…», «-(으)ㄹ 수 있어요»). | Palabras sueltas sin contexto. |
| Shadowing | Escuchar el modelo, repetirlo a la vez, comprobarlo con `SpeechCheck` y luego responder libremente. | Grabar sin un modelo con el que comparar. |
| Enseñanza por tareas (Ellis) | Misiones de uso real: escribir a una universidad, presentarse, entender un aviso. | Tareas que solo existen en un examen. |
| Aprendizaje autorregulado (Zimmerman) | Planificar (meta de la sesión), supervisar (seguridad en la respuesta) y reflexionar (una línea al cerrar). | Progreso opaco. |
| Autodeterminación (Deci y Ryan) | Autonomía: la meta y el modo examen los elige el alumno. Competencia: un mapa de dominio honesto. Vínculo: el compañero del diario y el calendario cultural. | Obligación, culpa y comparación con otros. |
| Hábitos (Fogg; Gollwitzer) | Un día mínimo de 5 minutos, la intención «cuándo y dónde» y el escudo semanal de racha. | Rachas que castigan un mal día. |
| Sobrejustificación (Lepper; Deci) | Recompensas cosméticas, inesperadas e informativas. | Puntos por respuesta, mensajes de pérdida, presión por cuenta atrás. |

## El ciclo de práctica

Una sesión es un ciclo de 5, 10 o 20 minutos, a elección del alumno. Tiene seis pasos:

1. **Calentamiento.** Entre 60 y 90 segundos para recuperar conceptos debidos o que se están olvidando.
2. **Input.** Un texto o audio breve, un poco por encima del nivel.
3. **Contraste.** «¿Qué notas?»: dos formas cercanas, una pregunta.
4. **Práctica guiada.** Entre 3 y 6 ítems adaptativos, con la escalera socrática.
5. **Aplicar.** Una producción proporcional a la etapa: 1–3 frases en gramática y vocabulario, la tarea completa en escritura.
6. **Reflexión.** La seguridad frente a lo que pasó de verdad, y una línea para mañana.

El modo examen cronometrado existe, pero es opcional; ya no se fuerza en los reintentos.

## Método socrático (historia 63)

Cada ítem lleva una escalera de peldaños que llevan al alumno hasta la respuesta sin dársela:

1. **Pregunta** sobre el malentendido concreto: el de la opción elegida o el error escrito detectado.
2. **Contraste** con un ejemplo distinto o con el español («en español dices *desde hace*…»).
3. **Acotar:** se descartan opciones, se da la primera letra o se resalta el fragmento que importa.
4. **Explicación.** Incluso después de ella, el alumno tiene que escribir o elegir la respuesta correcta.
5. **Cómo se corrige** (historia 67, decisión del responsable del 10 de diciembre de 2026). Solo si vuelve a fallar con la explicación ya en pantalla, se muestra la solución trabajada:
   - su última respuesta, con las palabras que cambian marcadas;
   - la forma correcta, con la parte clave resaltada y su audio;
   - el método para ese tipo de actividad y la regla.

   Aun así tiene que escribirla o elegirla para seguir, y cuenta como «tras la explicación».

**Al acertar** (historia 67) siempre se ve un «Por qué» breve:
- la forma correcta resaltada;
- la razón de la opción elegida, o la regla del concepto si el ítem no la tiene.

La lección completa y el ejemplo siguen en «Ver más».

**Reglas de escritura de los peldaños**, comprobadas por tests:

- Ningún peldaño anterior a la explicación contiene la respuesta ni ninguna respuesta aceptada.
- Cada peldaño es una pregunta de 140 caracteres como máximo; la explicación puede llegar a 280.
- La ayuda va en español; los ítems de inglés llevan también ayuda en inglés, porque el inglés va en inmersión por defecto.
- Tono adulto: nada infantil, sin culpa y sin exclamaciones vacías.

**Puntuación:**

| Momento del acierto | Cuenta para la nota | Para el modelo del alumno |
| --- | --- | --- |
| A la primera | 1 | 1 |
| Con pista | 0,5 | 0,6 o 0,3 |
| Tras la explicación | 0 | 0 |

El resultado lo dice tal cual: «4 a la primera · 1 con pista».

**Escritura y voz:**

- Sin conexión, las preguntas salen de las comprobaciones de `analyzeWriting` y de las señales de voz (`socratic-writing.ts`): una abierta, otra para localizar y una pista de la regla sobre el punto más débil, citando solo palabras del alumno.
- Con cuenta y consentimiento, un tutor de IA opcional pregunta en lugar de corregir.
- El tutor admite hasta 4 respuestas del alumno; la quinta pregunta cierra con reflexión. Nunca da la frase corregida: un turno que cita lo que el alumno no escribió, o que trae un tramo largo en el idioma que se aprende, se rechaza. Ante cualquier fallo, la escalera fija toma el relevo (detalles en `docs/QA-STORY-63.md`).

## Feedback

- **Una línea por defecto:** el porqué de la opción elegida. La lección y el ejemplo se abren a petición.
- **Un porqué por opción:** cada opción incorrecta explica su propio error, no un texto común.
- **Lo que cuenta como evidencia de producción:**
  - en escritura, las comprobaciones de `analyzeWriting` y los chunks pedidos;
  - en voz, una grabación y al menos la mitad de las palabras clave en `SpeechCheck`;
  - en escucha, aciertos sin transcripción.
  - Si el navegador no tiene reconocimiento de voz, se acepta la grabación con escucha posterior, marcada como «autoevaluado».

## Motivación y disciplina sin trampas

- **Solo cuenta la práctica real.** Marcar casillas nunca suma progreso.
- **Mapa de dominio:** muestra la evidencia real («7/10 a la primera, hace 14 días») y el nivel de evidencia. Nunca usa solo el color.
  - Dominado: 8 de las últimas 10 respuestas a la primera (con 6 o más) y recuerdo de 0,9 o más.
  - Se está olvidando: recuerdo por debajo de 0,8. «Repasar lo que se olvida» abre un ciclo que practica esos conceptos primero.
  - Siguiente: los conceptos de la próxima etapa abierta de cada habilidad. Lo que queda más lejos no se enseña todavía.
  - Poca evidencia por debajo de 6 respuestas; mucha desde 20.
- **Misiones:**
  - se completan solo cuando pasan las comprobaciones deterministas;
  - el modelo de respuesta aparece después del intento;
  - la recompensa es un sello con fecha.
- **Retos:**
  - uno semanal, igual para todos esa semana (de lunes a domingo, elegido por el número de semana), y uno de temporada mientras dura una fiesta coreana del calendario cultural;
  - el progreso sale solo de la evidencia guardada (días con práctica, ciclos, aciertos a la primera, repasos, misiones);
  - las recompensas son pegatinas, inesperadas y que nunca se pierden;
  - nunca muros de pago, cuentas atrás de presión ni pérdidas.
- **El compañero, un marcapáginas de tulipán:**
  - elogia el proceso y la estrategia, no la persona;
  - tras un error anima con una pista, no con consuelo vacío;
  - con movimiento reducido cambia de pose sin animación;
  - seis poses (en reposo, concentrado, anima, orgulloso, descansando, curioso) que salen de `companionState`, sin texto en el dibujo;
  - aparece en Inicio, durante los ítems del ciclo, en el resultado y en el mapa de dominio.
- **Disciplina:**
  - la intención «cuándo y dónde» se elige con chips en el plan de hoy y la repite el recordatorio;
  - el ciclo termina con una línea para mañana: el concepto que más ayuda necesitó;
  - la revisión semanal compara ciclos y aciertos a la primera con la semana anterior y propone una pregunta de reflexión.

## Cómo aprendes: medir sin telemetría (10.9)

El panel «Cómo aprendes» está en el cajón de apoyo de Estudiar. Se calcula en el dispositivo con el modelo del alumno y el journey; nada sale de él salvo en la copia del dispositivo o en la sincronización opcional.

| Medida | Qué cuenta |
| --- | --- |
| Acierto a la primera | Ítems acertados sin pista entre ítems contestados, en las últimas 6 semanas (de lunes a domingo). |
| Uso de pistas | Ítems resueltos después de ver algún peldaño de la escalera, esta semana frente a la anterior. |
| Tiempo de práctica | Los minutos que ya mide el journey (`dailySeconds`). |
| Retención diferida | Repasos de conceptos 6 días o más después del anterior; se cuentan como recordados los de nota «bien» o «fácil». |
| Calibración | Acierto a la primera cuando el alumno marcó «seguro» frente a cuando marcó «dudando». |

- **Lectura honesta:**
  - con menos de 30 respuestas el panel avisa de que hay poca evidencia;
  - la calibración solo se interpreta con 5 respuestas o más en cada lado;
  - «seguro» con un 80 % o más de acierto es una buena guía; por debajo, se propone comprobar la regla antes de marcarlo;
  - «dudando» con un 70 % o más de acierto invita a confiar un poco más.
- **Texto primero:** las cifras semanales son una tabla; las barras solo las repiten. En pantallas estrechas los ciclos y los minutos se pliegan bajo la semana.
- **Lo que no puede decir:** si el método funciona mejor que otro. Eso exige un piloto voluntario con consentimiento (decisión del responsable).

## Dificultades de los hispanohablantes

**Inglés:**

- falsos amigos (*actually*, *career*, *sensible*, *library*);
- /ɪ/–/iː/, /æ/–/ʌ/ y /b/–/v/;
- la «e» que se añade ante s + consonante («*e*study»);
- consonantes finales y la terminación -ed;
- acento de palabra y de frase, y formas débiles;
- artículos («*the* life is…») y preposiciones;
- present perfect con *since*/*for* («desde hace»);
- el sujeto que se omite («*Is* raining»);
- *make*/*do*, phrasal verbs, y gerundio frente a infinitivo.

**Coreano:**

- las tríadas de consonantes (ㄱ/ㅋ/ㄲ), aplazadas hasta tener audio grabado;
- las vocales ㅓ/ㅗ/ㅡ/ㅜ y la fusión ㅐ/ㅔ;
- los 7 sonidos de 받침, el enlace, la nasalización (합니다 [함니다]) y la tensificación; la ㄹ;
- las partículas: 은/는 frente a 이/가, 을/를, y 에 frente a 에서 (el «en» del español cubre ambas);
- el orden SOV, con el verbo al final;
- 해요체, 합니다체, 반말 y el honorífico -시-;
- números nativos frente a sinocoreanos, y contadores;
- las raíces sinocoreanas, enseñadas como las latinas.

## Reglas de autoría

- **Mínimos por etapa reescrita:**
  - 12 ítems y 4 tipos de ejercicio;
  - una escalera en cada ítem y un porqué en cada opción;
  - 3 conceptos y una tarea de producción.
- **Contenido original.** Los formatos se etiquetan «estilo TOPIK» o «estilo IELTS»; nunca se presentan como exámenes pasados ni se inventan cifras.
- **Coreano sin revisión nativa** (decisión del responsable, 2026-11-24):
  - el contenido pasa comprobaciones automáticas de partículas y terminaciones;
  - la práctica en coreano lo indica con un aviso visible;
  - el campo `review` de cada banco queda preparado para cuando haya un revisor.
- **Auditoría.** `content-audit.test.ts` impide que crezcan los enunciados plantilla, el feedback genérico y el texto tras cada respuesta. Cada ola de contenido baja sus techos.
- **Formato de los bancos (10.3):**
  - un fichero por etapa en `src/infrastructure/data/exercises/{en,ko}/{habilidad}-{nn}.ts`, creado con `stageExercises` de `build.ts`;
  - tras añadir un fichero, `node scripts/exercise-banks.mjs` regenera `exercise-bank-{en,ko}.ts`; cada idioma es un chunk diferido que solo se descarga al practicar (10.5);
  - un error escrito a propósito (la opción incorrecta, la frase de «encuentra el error») no cuenta para las comprobaciones de coreano: se revisan la opción correcta y la frase ya corregida;
  - cada concepto tiene **una** escalera: una pregunta (`q`), un contraste opcional (`c`) y la explicación (`x`); los ítems de ese concepto la comparten;
  - las pistas son preguntas de 140 caracteres como máximo y nunca contienen la respuesta; la explicación tiene 280 como máximo;
  - la ayuda va en español y, en los ítems de inglés, también en inglés, porque la práctica de inglés se muestra en inglés.
- **Reglas que comprueban los tests:**
  - `exercise-content.test.ts` comprueba los mínimos y el formato;
  - `korean-content-accuracy.test.ts` comprueba 은/는, 이/가, 을/를, 과/와, 아/야, 이에요/예요 y 습니다/ㅂ니다 con `hasFinal`;
  - además, impide los pares mínimos que contrastan ㄱ/ㅋ/ㄲ y sus tríadas, aplazados hasta tener grabaciones nativas.
- **Escucha:**
  - el guion original se oye antes que los ítems, y el vídeo de YouTube queda como escucha extensiva opcional y sin nota;
  - si se abre la transcripción de un ítem, ese ítem no puntúa;
  - si se abre la del guion, el resumen final no verifica la escucha.
