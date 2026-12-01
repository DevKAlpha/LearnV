# Auditoría integral de LearnV · Fases 0–10 e historias de usuario (2026-11-30)

**Alcance:** el plan de mejora completo (fases 0 a 10) y las 63 historias de usuario (de la 1 a la 64; la 37 no existe) con las que se estructuró el proyecto.

**Rama auditada:** `feature/phase10-learning-reform`. Incluye el paso de optimización recomendado al cierre de la Fase 10 (sección 2).

## Cómo se ha auditado

- **Código:** cada historia y cada entregable del plan se buscó en el código (`src/`, `apps/api`, `packages/schemas`, `scripts/`, workflows y `e2e/`), con al menos un fichero y una prueba como evidencia.
- **Puertas completas:** Vitest (web y API), `tsc` (web y API), ESLint, límites de arquitectura, build con presupuestos, smoke con red visual y matriz de 10 dispositivos.
- **Medidas:**
  - Lighthouse móvil, A/B contra la build de 9.7 (feb2b70), mediana de 5;
  - traza de Chrome con CPU 4×;
  - auditoría de contenido (`scripts/content-audit.mjs`);
  - detector de diseño (`impeccable detect`);
  - `pnpm audit`.
- **Repositorio:** ramas locales y remotas, workflows, `VERSION`, README y snapshot del radar.

**Sin verificar** (y por qué):
- **Estado de CI en GitHub:** `gh` no tiene sesión en este equipo.
- **Docker de extremo a extremo** (Nginx + API + PostgreSQL): no se ha ejecutado nunca.
- **Dispositivos reales, Safari de escritorio y VoiceOver:** solo hay emulación.

## 1. Resumen ejecutivo

**Estado:** las 11 fases del plan están construidas, probadas y documentadas.

| Historias | Estado |
| --- | --- |
| 54 | Cumplidas |
| 9 | Parciales |
| 0 | No hechas |

Las parciales lo son por **publicación, documentación o alcance**, no por funciones ausentes. Única excepción: la entrevista no tiene práctica por voz.

**Lo más importante:**

1. **Nada de las fases 0–10 está publicado.**
   - `main` (y producción) sigue en `dc2701e`, «publish validated stories 55-62».
   - La rama de trabajo lleva 105 commits por delante, apilados en ramas `feature/phase*` sin fusionar.
   - `prerelease` y `qa` también están atrás.
   - Consecuencias:
     - los usuarios no tienen nada de este trabajo;
     - el cron que propone el radar por PR no se ejecuta, porque solo existe en las ramas de fase;
     - el ciclo de versiones (`VERSION`) nunca se ha usado.
2. **La entrevista es solo escrita.**
   - El chatbot y la página de entrevistas no tienen voz, ni grabación, ni transcripción.
   - La entrevista GKS es oral. La práctica oral existe en Estudio (shadowing y `SpeechCheck`), pero no en el apartado que simula la entrevista.
3. **El rendimiento de carga sigue fuera de objetivo.**
   - LCP móvil simulado de 3,5 a 4,7 s, frente a un objetivo de menos de 2,5 s.
   - La regresión de la Fase 10 frente a 9.7 se ha reducido a la mitad con la optimización (sección 2).
4. **Documentación y herramientas con desfase:**
   - el README describe la app de antes de las fases 6–10;
   - faltan piezas de herramientas planificadas en la Fase 1 (Prettier, stylelint, umbral de cobertura con su script roto, `noUncheckedIndexedAccess`).

**Auditoría de diseño (impeccable): 16/20, Good.** Igual que en 9.7: la optimización devuelve rendimiento a 3 (ver 6.3).

## 2. Paso recomendado ejecutado: optimización de la carga

**Commits:**
- 7a62571: islas bajo el pliegue tras la portada, ya en el cierre 10.9;
- 30504a0: bancos por etapa, índice de conceptos y arranque más ligero;
- el ajuste final de espera al pintado.

**Cambios:**
- **Bancos de ejercicios por etapa:**
  - Antes, cada idioma era un único chunk: 180 KB (57 KB gzip) en inglés y 113 KB (34 KB gzip) en coreano.
  - Ahora hay 72 chunks, uno por etapa, de 3–6 KB cada uno, en `bank-loaders.ts`.
  - El ciclo pide su etapa y las ya practicadas, porque el calentamiento las usa. Ese conjunto queda fijo al abrir la etapa, así que un cambio de progreso en otra pestaña no cambia los bancos a mitad de ciclo.
  - El test de nivel pide todo el idioma.
  - El service worker precachea las 72 etapas por su ruta de origen.
- **Índice de conceptos:**
  - El mapa de dominio cargaba el banco entero del idioma solo para listar los conceptos de cada etapa.
  - Ahora lee `stage-concepts.ts` (6 KB), que genera `scripts/exercise-banks.mjs` a partir de los bancos.
  - Un test falla si un banco cambia sin regenerar el índice.
- **Arranque más ligero:**
  - El precargador de rutas, el favicon dinámico y la palabra secreta pasan a la isla diferida, que espera al primer pintado.
  - `data-app-context`, que colorea la marca móvil desde el primer pintado, se queda en el shell.
  - Un grupo de `codeSplitting` de Rolldown junta en un solo chunk (`startup-shared`) los módulos pequeños que comparten el arranque y las pantallas diferidas.
- **Espera al pintado:** `afterHeroPaint()` espera a la carga de las imágenes con `fetchpriority="high"` y también a la primera entrada `largest-contentful-paint` (`paint` en Safari), con un tope de 2,5 s.

**Arranque:**

| | Cierre 10.9 | Ahora |
| --- | --- | --- |
| JS | 392.068 B (129.932 gzip) | 386.140 B (127.010 gzip) |
| Chunks estáticos | 11 | 5 |
| Margen hasta 130.000 gzip | 68 B | 2.990 B |
| CSS | 40.989 B gzip | 40.989 B gzip, sin cambios |

**LCP móvil:** Lighthouse, mediana de 5, base 9.7 y build actual medidas seguidas.

| Ruta | 9.7 | Cierre 10.9 (Δ) | Ahora (Δ) |
| --- | --- | --- | --- |
| `/` | 3,33 s | +0,42 s | 3,48 s (+0,15) |
| `/study/korean` | 3,80 s | +1,10 s | 4,23 s (+0,43) |
| `/tests/en/en-reading-01` | 4,09 s | +0,75 s | 4,71 s (+0,62) |
| `/profile` | 3,20 s | +0,61 s | 3,50 s (+0,30) |

- **Ruido de medición:** entre tandas, la misma build de 9.7 dio en `/profile` 3,20 y 3,79 s, y en Home una puntuación de entre 63 y 74. Solo las diferencias de más de unos 0,3 s son fiables.
- **Ruta de práctica:** su diferencia restante viene del contenido nuevo. La pantalla del ciclo pesa 69 KB, frente a la sesión de test anterior. Además carga el texto del compañero y las etiquetas de concepto.
- **La «tarea larga antes del primer pintado» que recomendé perfilar** ya no es una causa abierta:
  - Es el primer layout del navegador, con las cachés de texto en frío: unos 300 ms con CPU 4× y 1,2 ms en régimen.
  - Mide lo mismo sin fuentes web, sin SVG, sin container queries, sin `text-wrap` y sin sombras.
  - No depende del CSS de la app y no hay acción que tomar.

## 3. Puertas de calidad (estado actual)

| Puerta | Resultado |
| --- | --- |
| Vitest (web y API) | 1.627 pruebas en 147 ficheros, todas en verde |
| `tsc` web y API, ESLint (0 avisos), arquitectura | En verde |
| Smoke y red visual (`VISUAL=1`) | 443/443 |
| Matriz de dispositivos (10 perfiles) | 170/170 |
| axe con contraste | 0 violaciones serias en las rutas y estados cubiertos, en los dos temas |
| `pnpm audit --prod` | Sin vulnerabilidades conocidas |
| `pnpm audit` (desarrollo) | 2 avisos, solo en herramientas (ver P3) |
| Contenido | 2.270 ítems; 54 % débiles (88 % en 10.0) |
| Detector de diseño | 1.627 avisos (1.621 en 9.7) |

**Tamaño del proyecto:**
- unas 44.300 líneas TS/TSX en `src/` (14.400 al empezar el plan);
- unas 2.000 en la API;
- 147 ficheros de prueba.

## 4. Fases del plan: entregado frente a planificado

| Fase | Estado | Entregado | Falta o se desvió |
| --- | --- | --- | --- |
| **0 · Correcciones críticas** | Completa | Las 8 correcciones: tareas con fecha, racha sin inflar, favicon con 132 etapas, journey validado, rutas con `BASE_URL`, contenido 학생 y transcripción, tema del sistema, `storage.persist()` y copia del dispositivo. | — |
| **1 · Calidad, seguridad y CI** | Casi completa | ESLint (typescript-eslint, react-hooks, jsx-a11y), jsdom y Testing Library, Playwright con axe, `createLocalStore`, CSP por hashes, cabeceras en Nginx, mapas ocultos y retirados, presupuesto de CSS, Dependabot, workflows de prerelease, release, QA y radar. | Prettier, stylelint, `noUncheckedIndexedAccess` y umbral de cobertura (y `test:coverage` falla por no tener proveedor). Journey y simulador siguen fuera de `createLocalStore`. `VERSION`, protección de `main` y limpieza de ramas: decisiones del responsable. |
| **2 · Sistema visual y UX** | Completa con deuda | Tokens semánticos, Tailwind v4 incremental, diálogo compartido (`useModal`), recorrido opcional, catálogos i18n por idioma, idioma de ayuda. | Los 301/51 overrides de tema no se han consolidado (los ratchets impiden que crezcan). |
| **3 · Motor de aprendizaje** | Completa | FSRS, plan diario, tipos de ejercicio, test de nivel, intercalado, Hangul, formatos TOPIK II 51–54 e IELTS Task 1/2 y Speaking Part 2, feedback de escritura y voz, chatbot con criterios robustos. | Grabación de voz en la página de entrevistas: pendiente desde la Fase 3. |
| **4 · GKS y perfil** | Completa | Línea temporal del ciclo, radar con fecha y fuente, perfil editable con límite de edad, checklist de documentos con plazos. | Confirmar fechas y `AGE_LIMIT` con la guía de cada ciclo nuevo. |
| **5 · Tablero y hábito** | Completa | Sugerencias del tablero, vista «Hoy», recordatorios y `.ics`, PWA instalable sin conexión, racha honesta con escudo, resumen semanal. | Avisos con la app cerrada (Web Push): no hechos. |
| **6 · Backend Express** | Hecha, sin probar en Docker | Workspace pnpm, Express 5, zod, helmet, rate-limit, Drizzle y PostgreSQL (PGlite en pruebas), acceso por enlace mágico, sincronización cifrada por entrada, borradores solo con opt-in, sin subida de documentos, consentimiento parental declarado. | `docker compose` nunca ejecutado. Producción pendiente de dominio HTTPS, SMTP, texto legal, copias de PostgreSQL y custodia de `DATA_KEY`. |
| **7 · Inmersión y efectos** | Completa | Volúmenes del libro, palabra del día, calendario cultural, celebraciones con movimiento reducido, easter eggs accesibles, pegatinas. | Ampliar cada año las fechas lunares y el 수능 (un test avisa). |
| **8 · Feedback con IA** | Hecha, no activada | Endpoint de feedback con consentimiento, cuota y rúbrica; complementa al determinista. | Clave de la API, límites de gasto y texto legal con Anthropic como encargado: decisiones del responsable. |
| **9 · Lavado de cara** | Completa con objetivos no alcanzados | Dependencias al día, tokens, iconos y marca únicos, primitivas, adaptación a 280–3840 px e impresión, contraste AA en los dos temas. | LCP < 2,5 s no alcanzado; overrides de tema; nuevas majors de GitHub Actions sin validar en CI. |
| **10 · Reforma del aprendizaje** | Completa | Modelo del alumno, selección adaptativa, ciclos, escalera socrática y tutor con IA (historia 63), 72 etapas escritas, mapa de dominio, misiones, retos, compañero, barras y cursor (historia 64), panel «Cómo aprendes», optimización de carga. | Etapas 7–22 y avanzadas sin reescribir (54 % de ítems débiles); coreano sin revisión nativa (avisado); piloto de eficacia pendiente. |

## 5. Historias de usuario

**Leyenda:**
- **Cumplida:** está en el código, probada y documentada.
- **Parcial:** existe, pero falta publicarla, actualizarla o una parte del alcance.

| # | Historia | Estado | Evidencia | Observaciones |
| --- | --- | --- | --- | --- |
| 1 | Interfaz intuitiva para móvil | Cumplida | Mobile-first desde 280 px, navegación inferior, objetivos de 44 px en táctil, matriz de 10 dispositivos (170/170). | Sin prueba en dispositivo real. |
| 2 | Datos reales de la GKS | Cumplida | `gks-2026.ts` y el ciclo con fuentes y fechas, `gks-radar.json` con comprobación por fuente. | Revisar con la guía de cada ciclo. |
| 3 | Material en inglés y coreano | Cumplida | 132 etapas y 18 avanzadas por idioma, 2.270 ítems, biblioteca, Hangul. | — |
| 4 | Pruebas para ambos idiomas | Cumplida | Ciclos de práctica, test de nivel, 72 etapas escritas a mano. | — |
| 5 | Retroalimentación completa al terminar | Cumplida | Resultado del ciclo («a la primera / con pista»), porqué por opción, escalera, feedback de escritura y voz, IA opcional, «Cómo aprendes». | — |
| 6 | Tema claro y oscuro | Cumplida | Sigue al sistema hasta que se elige; contraste AA en los dos (axe). | — |
| 7 | Pruebas orientadas a speaking y writing | Parcial | Producción con evidencia en Estudio: `analyzeWriting`, `SpeechCheck`, shadowing, TOPIK 51–54, IELTS Task 1/2 y Part 2. | Falta la voz en el apartado de entrevistas. |
| 8 | Apartado exclusivo de entrevistas | Cumplida | `/study/interviews` y el chatbot. | Solo texto (ver historia 35). |
| 9 | Validar vídeos en la app | Cumplida | `LiteYouTube` con youtube-nocookie y CSP `frame-src`; en el ciclo, escucha opcional y sin nota. | — |
| 10 | Apartados independientes por idioma | Cumplida | `/study/english`, `/study/korean`, `/tests/en`, `/tests/ko`. | — |
| 11 | Animaciones de navegación | Cumplida | Transiciones de ruta, alternativas con movimiento reducido. | — |
| 12 | Beca actualizada a diario | Parcial | En producción, el deploy diario de `main` (06:17) refresca el radar. | El snapshot del repo es del 2026-09-21. El workflow que lo propone por PR solo existe en las ramas de fase. No se pudo comprobar CI. |
| 13 | Paleta de tulipanes | Cumplida | DESIGN.md «The Tulip Travel Journal»; tokens en los dos temas. | — |
| 14 | Interactividad de tarjetas y apartados | Cumplida | Estados hover, foco, activo, deshabilitado, carga y error en las primitivas (9.5). | — |
| 15 | Favicons dinámicos | Cumplida | `DynamicFavicon`: progreso por idioma y apartado, tema. | — |
| 16 | Calidad y densidad de iconos y textos | Cumplida | `AppIcon` vectorial, PNG 192/512/maskable desde una fuente única, suelo de 12 px. | Nitidez del cursor en alta densidad: revisión manual. |
| 17 | Fuente según el idioma | Cumplida | Noto Sans KR diferida en rutas e interfaz coreanas; fuentes del sistema como respaldo. | — |
| 18 | Calidad de detalles y logo renovado | Cumplida | Tulipán único (`brand-tulip.ts`) para marca, favicon, cargador e iconos. | — |
| 19 | Simulador de la prueba escrita | Cumplida | `WrittenSimulatorPage`: Personal Statement, Study Plan y coherencia. | La GKS no tiene examen escrito nacional; simula el expediente, y el README lo aclara. |
| 20 | Explicar cada apartado | Cumplida | `ContextualPageHelp`, ayuda por sección, guía de la app. | — |
| 21 | Cambio de fuente | Cumplida | Manrope variable, precargada. | — |
| 22 | Validación completa | Cumplida | Puertas de la sección 3 y `docs/VALIDATION-2026-08-23.md`. | CI remota y Docker sin verificar. |
| 23 | Vídeos de feedback en beca | Cumplida | `docs/GKS-GUIDANCE-VIDEOS.md` y `GksPage`. | — |
| 24 | Easter egg «ninini» | Cumplida | Botón en el crédito de Perfil, accesible por teclado. | Sin prueba automática. |
| 25 | Arquitectura y repositorio organizados | Parcial | Capas comprobadas por `check-architecture.mjs`; ramas por apartado (`home`, `scholarship`, `study`, `documents`, `profile`, `platform`). | 55 ramas remotas; las fases viven en ramas apiladas sin fusionar. |
| 26 | README en condiciones | Parcial | `README.md` (240 líneas): apartados, arquitectura, comandos, Docker, ramas, calidad. | Desfasado: dice Vite 7, no cita Tailwind, PWA, ciclo, método socrático, misiones, compañero, cursor ni el tutor. |
| 27 | Pruebas de uso simulando al usuario | Cumplida | e2e de flujos completos (ciclo con escalera, misión, día mínimo, tutor con modelo falso, sin conexión) y validación de historias. | — |
| 28 | Recorrido por la app | Cumplida | `SectionTour` opcional y la guía. | — |
| 29 | Optimización y fluidez | Parcial | Presupuestos de arranque, islas diferidas, precache, movimiento solo en composición. | LCP de 3,5–4,7 s frente a < 2,5 s. |
| 30 | Pre-releases y releases | Parcial | Workflows `prerelease`, `release`, `release-gate` y `docs/RELEASES.md`. | Nunca usados de extremo a extremo: falta `VERSION` y `main` no está protegida. |
| 31 | Responsive en PC y portátiles | Cumplida | Navegación con etiquetas desde tablet, composiciones a dos columnas, 1920 y 2560 px en la matriz. | — |
| 32 | Rachas y trazabilidad | Cumplida | Racha honesta con escudo semanal, journey, minutos diarios, resumen semanal, «Cómo aprendes». | — |
| 33 | Análisis de resultados del estudio | Cumplida | `LearningAnalysisPanel`, mapa de dominio, «Cómo aprendes». | — |
| 34 | Recomendaciones (series, música, documentos) | Cumplida | Centro de recomendaciones según las debilidades: 16 recursos (3 series, 2 de música, 5 documentos, 4 cursos, 2 de práctica). | Catálogo pequeño. |
| 35 | Chatbot entrevistador | Parcial | Prototipo interactivo con preguntas, repreguntas y puntuación por criterios. | Solo texto: sin voz ni grabación. |
| 36 | Feedback y consejos al final del chatbot | Cumplida | `summarizeInterviewSession` y `createInterviewSessionAdvice`. | — |
| 38 | Personalidades del entrevistador | Cumplida | 4 (analítica, directa, cercana, estratégica), rotan en cada sesión. | — |
| 39 | Enlace entre chatbot y estudio | Cumplida | `interview-learning-link`. | — |
| 40 | Entrevista dinámica e invisible | Cumplida | `interview-adaptation`, a partir del chatbot y del nivel en EN/KO; no se muestra. | — |
| 41 | Log de puntuación invisible | Cumplida | `interview-score-log` (200 entradas, sin el texto de las respuestas). | A diferencia de los otros logs, se sincroniza y entra en la copia (P3). |
| 42 | Log de errores del aprendizaje | Cumplida | `learning-error-log` por área (100 entradas, solo en el dispositivo). | — |
| 43 | Certificaciones en Beca | Cumplida | Guía de certificaciones con las que más cuentan. | — |
| 44 | Certificaciones dinámicas | Cumplida | `CertificationOpportunityCatalog`: gratuitas o de pago, presenciales o virtuales. | — |
| 45 | Log de certificados como copia | Cumplida | `gks-certification-log` y su copia. | — |
| 46 | Rama de QA con limitaciones | Parcial | Rama `qa`, alcance `learning-qa`, workflow `qa-learning`. | Desactualizada: no tiene las fases 0–10. |
| 47 | Inicio menos confuso | Cumplida | `docs/QA-STORIES-46-50.md`; plan del día como entrada. | — |
| 48 | Estudio más lineal | Cumplida | Ruta guiada, test de nivel, etapa siguiente. | — |
| 49 | Beca de lo sencillo a lo complejo | Cumplida | `docs/QA-STORIES-46-50.md`. | — |
| 50 | Documentos de fácil a difícil | Cumplida | Checklist ordenado y con plazos de preparación. | — |
| 51 | Voces con acentos | Cumplida | 10 acentos de inglés y voces coreanas, ritmo elegible (`docs/STUDY-VOICES.md`). | Dependen de las voces del sistema. |
| 52 | Personalización cultural de los ítems | Cumplida | `LanguageCulture`, `docs/LANGUAGE-CULTURE.md`. | — |
| 53 | Animaciones de los ítems | Cumplida | `docs/LANGUAGE-MOTION.md`. | — |
| 54 | C1 automático al acabar la cadena | Cumplida | 18 etapas avanzadas por idioma (`docs/ADVANCED-LANGUAGE-PATHS.md`). | — |
| 55 | Estética de la cadena de ejercicios | Cumplida | `docs/QA-STORY-55.md`. | — |
| 56 | Estética de libro, anime o manhwa | Cumplida | El diario ilustrado, `docs/QA-STORY-56.md`. | — |
| 57 | Módulo para retomar desde B1 y TOPIK I | Cumplida | `LanguageRestartModule`. | — |
| 58 | Biblioteca de textos | Cumplida | `LibraryPanel` y biblioteca de lectura. | — |
| 59 | Diferencias culturales España–Corea con historias reales | Cumplida | Guía cultural con testimonios reales enlazados, fecha de comprobación y nota de vigencia. | — |
| 60 | Tablero de tareas y objetivos | Cumplida | `TaskBoardPanel`, sugerencias, `.ics`. | — |
| 61 | Textos con más personalidad | Parcial | La Fase 10 reescribió el ciclo, el compañero y las 72 etapas. | Las etapas 7–22 y avanzadas conservan feedback genérico (40 % de los ítems). |
| 62 | Guía para llevar la beca de principio a fin | Cumplida | Guía de vida de becario con fuentes. | — |
| 63 | Método socrático | Cumplida | Escalera por ítem, sin conexión; tutor con IA opcional que no da la respuesta (`docs/QA-STORY-63.md`). | — |
| 64 | Barras de scroll y puntero propios | Cumplida | `scrollbars.css`, cursor del diario (`docs/QA-STORY-64.md`). | Safari y alta densidad: revisión manual. |

**Parciales (9):** 7, 12, 25, 26, 29, 30, 35, 46, 61. La 7 y la 35 comparten causa: la voz en la entrevista.

## 6. Hallazgos por severidad

### P1 · Antes de dar el trabajo por entregado

1. **Fases 0–10 sin publicar** (historias 12, 25, 30 y 46).
   - `main` en `dc2701e`; la rama actual va 105 commits por delante.
   - `prerelease` (`1c70824`) y `qa` (`65e82f5`) atrasadas.
   - Sin `VERSION`, `release-gate` no se activa.
   - **Recomendación** (decisión del responsable): subir la rama y abrir el PR a `prerelease` según `docs/RELEASES.md`, crear `VERSION` y proteger `main`. Después sincronizar `qa`.
2. **Entrevista sin voz** (historias 7 y 35).
   - Ni el chatbot ni la página de entrevistas graban ni transcriben.
   - **Recomendación:** reutilizar `useStageRecording` y `SpeechCheck` del ciclo en el chatbot. Respuesta hablada, transcripción con Web Speech donde exista, y si no, grabación con autoevaluación.
3. **LCP fuera de objetivo** (historia 29).
   - 3,5–4,7 s.
   - La causa estructural es el primer render en cliente: `react-dom` pesa unos 170 KB del arranque, ya diagnosticado en 9.7.
   - **Recomendación:** prerenderizar el HTML de las rutas principales en el build. Es un cambio de arquitectura y se decide aparte. Lo inmediato es partir el contenido de la ruta de práctica: texto del compañero y etiquetas de concepto.

### P2 · Próxima iteración

4. **README desfasado** (historia 26).
   - Actualizar versiones (Vite 8, Vitest 5, TypeScript 6, Tailwind 4, pnpm 12).
   - Añadir: PWA, ciclo, método socrático, tutor, misiones, compañero, panel, cursor, chatbot, API e IA opcional.
   - Enlazar `docs/LEARNING-METHOD.md` y esta auditoría.
5. **Radar del repositorio con 70 días** (historia 12). Producción se refresca, pero el respaldo offline no, hasta que el workflow de PR llegue a `main`.
6. **Docker nunca ejecutado** (Fase 6): `docker compose up --build` con PostgreSQL real y el proxy de Nginx.
7. **Contenido:**
   - 54 % de ítems débiles en las etapas 7–22 y avanzadas;
   - coreano sin revisión nativa (avisado en pantalla);
   - piloto de eficacia pendiente.
8. **Deuda de temas:** 301/51 overrides y 1.014 colores fuera de paleta según el detector. Los ratchets impiden que crezcan.
9. **CI remota sin verificar:** las majors de `actions/*` (checkout v7, setup-node v7, upload/download-artifact v7/v8) solo se validan con una ejecución real.

### P3 · Mejoras menores

10. **Herramientas de la Fase 1 sin hacer:** Prettier, stylelint, `noUncheckedIndexedAccess` y umbral de cobertura. `pnpm test:coverage` falla: no hay `@vitest/coverage-v8`.
11. **Journey y simulador fuera de `createLocalStore`:** sin validación común ni sincronización entre pestañas.
12. **`learnv-interview-score-log-v1` se sincroniza con la cuenta y entra en la copia**, a diferencia de los logs de errores y de certificados. Debería estar en `DEVICE_ONLY`.
13. **Avisos de `pnpm audit` en herramientas de desarrollo:**
    - `source-map-js` <1.2.2, a través de svgo y tailwind (alta, denegación de servicio con mapas maliciosos);
    - `esbuild` ≤0.24.2, a través de drizzle-kit (moderada, servidor de desarrollo).
    - No llegan a producción. Arreglo: `pnpm.overrides` para `source-map-js`; para esbuild, esperar a drizzle-kit.
14. **Diseño:**
    - paleta de respaldo del cursor distinta de DESIGN.md;
    - radio del bocadillo del compañero fuera de escala;
    - variables para la tinta de `BrandMark` e `InterviewScene` (pendiente de 9.4).
15. **Sin hacer:** Web Push (avisos con la app cerrada) y corrección en servidor (Fase 6).
16. **Ramas:** 55 remotas y `backup/*` locales. La limpieza es decisión del responsable.

### 6.3 Auditoría de diseño (impeccable)

| Dimensión | 9.7 | Cierre 10.9 | Ahora | Motivo |
| --- | --- | --- | --- | --- |
| Accesibilidad | 4 | 4 | 4 | axe con contraste: 0 serias; tablas de texto; teclado en todos los ejercicios. |
| Rendimiento | 3 | 2 | 3 | Regresión de la Fase 10 reducida a la mitad; arranque con margen; LCP aún fuera de objetivo. |
| Temas | 2 | 2 | 2 | Overrides sin consolidar. |
| Responsive | 4 | 4 | 4 | 170/170, 280–3840 px, impresión. |
| Integridad | 3 | 3 | 3 | Un sistema; 1.627 avisos del detector, todos verificados. |
| **Total** | **16** | **15** | **16/20** | |

## 7. Decisiones del responsable (todas en un sitio)

1. **Publicación:**
   - subir la rama y abrir el PR a `prerelease`;
   - crear `VERSION` (`1.0.0A`) y proteger `main`;
   - sincronizar `qa`;
   - limpiar ramas.
2. **Producción con cuenta (Docker):** dominio HTTPS, SMTP, texto legal de privacidad (con Anthropic como encargado si se activa la IA), copias de PostgreSQL y custodia de `DATA_KEY`.
3. **IA:**
   - clave y límites de gasto;
   - cuota del tutor (hoy compartida con el feedback);
   - evaluación adversa real, que cuesta dinero.
4. **Contenido:** revisión nativa del coreano y piloto de eficacia con 3–5 alumnos.
5. **Diseño:** «cubiertas del diario» de los retos.
6. **Rendimiento:** prerenderizar el HTML de las rutas principales para llegar a LCP < 2,5 s.

## 8. Plan recomendado

| Orden | Tarea | Hallazgos |
| --- | --- | --- |
| 1 | Publicación (decisión del responsable): PR a `prerelease`, `VERSION`, `main` protegida, `qa` sincronizada. CI real validará las majors de Actions y activará el cron del radar. | P1.1, P2.5, P2.9 |
| 2 | Voz en la entrevista. | P1.2 |
| 3 | README actualizado. | P2.4 |
| 4 | Docker de extremo a extremo. | P2.6 |
| 5 | Herramientas y deuda de la Fase 1. | P3.10–P3.13 |
| 6 | Contenido: reescritura de las etapas 7–22 por olas, como en la Fase 10, más la revisión nativa. | P2.7 |
| 7 | Rendimiento estructural (prerender) y temas (overrides a tokens). | P1.3, P2.8 |
