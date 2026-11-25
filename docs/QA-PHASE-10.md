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
