# Fase 9 · Lavado de cara del front-end (sin cambiar estética, colores ni concepto)

Rama `feature/phase9-visual-polish`, sobre `feature/phase8-ai-feedback` (539c4f1). El plan completo está en el plan del proyecto (Fase 9). Este documento recoge la línea base y los resultados de cada etapa.

## 9.0 · Preparación y línea base (2026-11-17)

### Contexto de diseño
- **`PRODUCT.md`** (impeccable `init`, entrevista con el responsable):
  - usuarios principales de 17–25 años en España preparando GKS-U;
  - posicionamiento local-first;
  - compromisos de marca (LearnV, tulipán, «우리의 Route to Corea», crédito DevKAlpha);
  - WCAG 2.1 AA.
- **`DESIGN.md`** y su sidecar `.impeccable/design.json` (impeccable `document`, modo scan): recogen el sistema **actual** como contrato.
  - North Star: **«The Tulip Travel Journal»**.
  - Nombres de color del set Journal.
  - Regla de profundidad: las sombras de tinta mandan y el cristal se reserva al chrome flotante pequeño.
  - Componentes «tactile and friendly».
  - Ninguna etapa de la Fase 9 puede contradecirlo.

### Herramientas añadidas
- **Proyectos de dispositivo en `playwright.config.ts`**, que ejecutan solo `e2e/devices.spec.ts`:

  | Proyecto | Dispositivo | Motor |
  | --- | --- | --- |
  | `iphone` | iPhone 15 | WebKit, táctil |
  | `iphone-se` | iPhone SE, 320×568 | WebKit, táctil |
  | `iphone-landscape` | iPhone 15 en horizontal | WebKit, táctil |
  | `pixel` | Pixel 7 | Chromium, táctil |
  | `pixel-landscape` | Pixel 7 en horizontal | Chromium, táctil |
  | `fold` | 280×653 | Chromium, táctil |
  | `ipad` | iPad Mini en vertical | WebKit |
  | `ipad-landscape` | iPad Mini en horizontal | WebKit |
  | `desktop-1920` | 1920 px | Chromium |
  | `desktop-2560` | 2560 px | Chromium |

- **`e2e/devices.spec.ts`:** mide por ruta el overflow horizontal, los errores de consola, si el h1 es visible, el solape del bloque flotante con el título o la primera acción, los objetivos táctiles menores de 24 y de 44 px (un checkbox cuenta con el área de su `label`; los `sr-only` de 1 px se excluyen) y el texto visible de menos de 12 px.
  - Escribe `test-results/device-findings/*.json`; `node scripts/device-report.mjs` los resume.
  - `DEVICES=strict` convierte los objetivos en aserciones.
- **`e2e/visual.spec.ts` ampliado:**
  - 10 tamaños: 280, 320, 390, 430, 844×390, 768, 1024, 1280, 1920 y 2560.
  - Las 15 rutas, en tema claro y oscuro: 300 capturas.
  - Reloj fijo (2026-11-13) para que el plan, la palabra del día y el calendario no cambien.
  - Filtros `VISUAL_SIZES` y `VISUAL_ROUTES`. Corregido el nombre de la captura de Home.
- **`e2e/helpers.ts`:** rutas, `prepare` y `openReady` compartidos por smoke, visual y dispositivos.
- **Línea base visual:** las 300 capturas de 9.0 están en `e2e/visual.spec.ts-snapshots/`; son locales e ignoradas porque dependen de las fuentes del sistema. Las capturas de página completa usan un timeout de 20 s, porque las rutas largas a 2560 px no se estabilizan en los 5 s por defecto.
- **`scripts/perf-report.mjs`:** Lighthouse 13.5 (versión fija) sobre `vite preview` en el puerto 4174, que no está en la lista de puertos bloqueados de Chrome. Formato móvil con throttling simulado y mediana de 3 ejecuciones por ruta.

### Línea base de rendimiento (Lighthouse móvil)

| Ruta | Puntuación | FCP | LCP | TBT | CLS | Speed Index | Bytes | Peticiones |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | 75 | 3.50 s | 4.08 s | 216 ms | 0.000 | 3.51 s | 423 KB | 49 |
| `/study/korean` | 88 | 2.89 s | 3.21 s | 61 ms | 0.000 | 3.04 s | 294 KB | 30 |
| `/tests/en/en-reading-01` | 83 | 2.82 s | 3.81 s | 72 ms | 0.000 | 2.99 s | 394 KB | 29 |
| `/profile` | 85 | 2.90 s | 3.37 s | 159 ms | 0.000 | 3.03 s | 319 KB | 36 |

**Presupuestos del build:**

| Recurso | Medido | Presupuesto |
| --- | --- | --- |
| JS de arranque | 390.816 B (129.295 gzip) | 400.000 |
| CSS de arranque | 377.826 B (81.037 gzip) | 380.000 |
| Precarga del service worker | 90 ficheros, unos 2,14 MB | — |

### Línea base de dispositivos (150 combinaciones de ruta y dispositivo)

| Proyecto | Viewport | Overflow > 1 px | Flotante tapa | Objetivos < 24 px | Objetivos < 44 px | Texto < 12 px | Errores |
| --- | --- | --- | --- | --- | --- | --- | --- |
| desktop-1920 | 1920×1080 | 0 | 0 | 17 | 213 | 0 | 0 |
| desktop-2560 | 2560×1440 | 0 | 0 | 17 | 213 | 0 | 0 |
| fold | 280×653 | 0 | 6 | 7 | 170 | 94 | 0 |
| ipad | 768×1024 | 0 | 2 | 17 | 152 | 19 | 0 |
| ipad-landscape | 1024×768 | 0 | 0 | 15 | 137 | 0 | 0 |
| iphone | 393×659 | 0 | 3 | 14 | 179 | 94 | 0 |
| iphone-landscape | 734×343 | 0 | 5 | 17 | 152 | 19 | 0 |
| iphone-se | 320×568 | 0 | 9 | 9 | 178 | 94 | 0 |
| pixel | 412×839 | 0 | 0 | 14 | 178 | 94 | 0 |
| pixel-landscape | 863×360 | 0 | 5 | 17 | 152 | 19 | 0 |

- **Sin overflow ni errores** en ninguna combinación.
- **Bloque flotante:** el peor caso es iphone-se `/study/interviews`, con 7.114 px² del título o la primera acción tapados.
- **Texto de menos de 12 px:** sobre todo las etiquetas `.nav-label` de la barra inferior en las rutas de estudio.
- **Objetivos de menos de 24 px:** son enlaces en línea fuera de párrafos (por ejemplo «Ver publicación oficial ↗» en `/gks`) y controles compactos. La medición cuenta cada checkbox con el área de su `label` y excluye los `sr-only`.

### Auditoría base (impeccable `audit`): 11/20, Acceptable

| # | Dimensión | Puntos | Hallazgo clave |
| --- | --- | --- | --- |
| 1 | Accesibilidad | 3 | axe AA en verde, pero sin comprobación de contraste. Emoji en el `aria-label` del h1 de Home y unos 46 glifos decorativos sin `aria-hidden`. |
| 2 | Rendimiento | 2 | LCP móvil de 3,2–4,1 s. CSS de arranque al 99,4 % (86 KB son `@font-face` de Noto Sans KR). El SW precachea 2,14 MB. |
| 3 | Temas | 2 | 1.025 colores fuera de paleta (detector); ratchets de tema al tope (308/51). |
| 4 | Responsive | 2 | Sin overflow de 280 a 2560 px, pero el bloque flotante tapa contenido en pantallas pequeñas o bajas. La tablet recibe la navegación móvil; a 2560 px se ve una caja de 1280. |
| 5 | Integridad | 2 | Sistema propio y coherente (veredicto **Pass**), pero con deriva: 326 radios y 244 tamaños fuera de escala, 3 sistemas de iconos, tulipán dibujado 4 veces, unos 229 selectores duplicados. |

- **Hallazgos:** P0 0 · P1 5 · P2 7 · P3 3. El informe completo está en `.impeccable/audit/` (local, no se commitea).
- **Detector** (`impeccable detect src`), 1.637 avisos:
  - 1.025 `design-system-color`;
  - 326 `design-system-radius`;
  - 244 `design-system-font-size`;
  - 41 `side-tab`: una parte es intencionada (lomo del libro en `.study-language-space`, citas de enunciado) y se clasifica en 9.3/9.5;
  - 1 `border-accent-on-rounded` (`task-board.css:10`).

## 9.1 · Dependencias al día (2026-11-17)

Cada paquete se revisó antes en context7 (`ctx7 library` y `ctx7 docs` con la versión concreta) y se subió en su propio commit con la puerta completa.

**Prueba de «sin cambio visual»:**
- Para TypeScript se usaron los hashes de `dist/`: todos los JS y CSS salieron idénticos.
- Para el resto se usaron las 300 capturas. Cuando cambió el navegador (Chromium 159), la línea base se volvió a capturar desde el build anterior, en un worktree, antes de comparar.

| Paquete | Desde | Hasta | Notas |
| --- | --- | --- | --- |
| typescript | 5.9.3 | **6.0.3** | Sin `baseUrl` (deprecado). `types`, `strict`, `target` y `lib` explícitos en `tsconfig.node.json`, que ahora también comprueba `e2e/` y `playwright.config.ts`. `scripts/pages-paths.d.mts`. |
| vite | 7.3.6 | **8.3.8** | Rolldown, minificado con Oxc y Lightning CSS. Build de 3,7 s a unos 1 s. CSS de arranque de 377.826 a 373.186 B. |
| @vitejs/plugin-react | 5.2.0 | **6.3.0** | Requiere Vite 8; sin cambios de configuración. |
| vitest | 3.2.7 | **5.1.0** | Vitest 3 traía sus propios tipos de Vite 7. Las 981 pruebas pasan sin cambios. `tsconfig.app.json` declara `types: ["node"]`. |
| react, react-dom | 19.2.8 | 19.2.9 (`~`) | **Fijado en 19.2:** React DOM 19.3.1 añade unos 30 KB al arranque (421.409 B, por encima de los 400.000). Se revisa tras 9.2. |
| react-router-dom | 7.18.2 | 7.18.5 | |
| @types/react / @types/react-dom | 19.2.x | 19.2.18 / 19.2.7 (`~`) | Van con React 19.2. |
| typescript-eslint | 8.72.2 | 8.73.0 | |
| eslint, @eslint/js | 9.39.5 | 9.39.5 | **Fijado en 9:** `eslint-plugin-jsx-a11y` 6.10.2, su última versión, admite ESLint hasta 9. |
| TypeScript 7 | — | — | **Fuera:** typescript-eslint 8.73 admite `<6.1`, y el compilador nativo que necesita (7.1) está en beta. |
| @playwright/test | 1.65.0 | 1.65.1 | Chromium 159 y WebKit 27.2. |
| jsdom | 31.0.0 | 31.0.1 | |
| @types/node | 24.13.3 | 24.19.2 | Se queda en 24.x, a juego con el runtime de Node 24 (la 26 describiría APIs que no existen). |
| @fontsource-variable/noto-sans-kr | 5.3.0 | 5.3.1 | |
| @anthropic-ai/sdk (API) | 1.8.0 | 1.9.0 | |
| nodemailer (API) | 10.5.0 | 10.6.0 | |
| pnpm (`packageManager` y workflows) | 11.19.0 | **12.21.0** | Instala con el mismo lockfile; añade al lockfile la entrada de pnpm (`packageManagerDependencies`). |

Ya estaban en su última versión: tailwindcss y @tailwindcss/vite 4.3.5, svgo 4.1.0, eslint-plugin-react-hooks 7.1.1, @axe-core/playwright, Testing Library, globals, express 5, zod 4, drizzle-orm/kit, helmet, express-rate-limit, pg, pglite y esbuild.

**Pendiente del responsable:** las GitHub Actions de los workflows tienen majors nuevas que solo se pueden validar con una ejecución real de CI:

| Action | Actual | Última |
| --- | --- | --- |
| `actions/checkout` | v4 | v7 |
| `actions/setup-node` | v4 | v7 |
| `actions/upload-artifact` | v4 | v7 |
| `actions/download-artifact` | v4 | v8 |
| `actions/configure-pages` | v5 | v6 |
| `actions/deploy-pages` | v4 | v5 |
| `actions/upload-pages-artifact` | v3 | v5 |
| `pnpm/action-setup` | v4 | v6 |

**Red visual endurecida:**
- `Math.random` fijo durante las capturas, porque el quiz de Hangul cambiaba en cada carga.
- Peticiones remotas bloqueadas, porque la miniatura de YouTube cargaba a destiempo.

**Puerta en el último salto:**
- 300/300 capturas.
- 99 pruebas e2e en Chromium y 150 comprobaciones de dispositivo.
- 981 pruebas web y 34 de la API.
- Lint, `tsc` y presupuestos: JS de arranque 392.195 B, CSS 373.186 B.

## 9.2 · Rendimiento y recursos (2026-11-17)

| Cambio | Efecto |
| --- | --- |
| Noto Sans KR fuera del CSS de arranque (`src/app/korean-font.ts`). Se enlaza desde el HTML en páginas coreanas y se carga en *idle* en el resto. | CSS de arranque de 373.186 a 292.750 B (gzip de 80,9 a 55,2 KB). |
| Precarga del woff2 latino de Manrope desde `index.html`. | La fuente principal empieza a bajar con el HTML. |
| Hojas de una sola pantalla (`learning-path`, `learning-audio`, `spiral-learning`, `advanced-path`) cargadas con su pantalla. | CSS de arranque de 292.750 a 278.772 B (gzip 52.609). |
| Cristal (`backdrop-filter`) solo en chrome fijo, fondos de modal y diálogos, en todas las pantallas. Sin `background-attachment: fixed`. | Menos repintado al desplazarse; 0 diferencias visuales. |
| Service worker: precache del camino diario; el resto se guarda en caché al abrirlo. | De 90 ficheros (unos 2,14 MB) a 75 (unos 1,56 MB). |
| `IntersectionObserver` en el espacio de idioma; resize de `SectionTour` coalescido por frame. | Sin lecturas de layout en cada scroll. |
| Presupuesto de CSS bajado (ratchet). | De 380.000 / 82.000 a 287.000 / 54.500 B gzip. |

**Lighthouse móvil**, mediana de 3, tras 9.2:

| Ruta | Puntuación | FCP | LCP | CLS |
| --- | --- | --- | --- | --- |
| `/` | 63 | 2.29 s (antes 3.50) | 3.28 s (antes 4.08) | 0 |
| `/study/korean` | 74 | 3.24 s | 4.19 s | 0 |
| `/tests/en/en-reading-01` | 81 | 2.90 s | 4.12 s | 0 |
| `/profile` | 87 | 2.59 s | 3.49 s | 0 |

**Lectura de las cifras:**
- **Ruido de medición:** en esta máquina Lighthouse registra una tarea «Unattributable» de 2–3,5 s que no aparece en una traza real de Chrome con CPU ×4. Con el mismo build el TBT de Home va de 160 a 1.900 ms y el LCP varía unos ±0,4 s, también con el build de Vite 7. Por eso:
  - el TBT no se usa como criterio;
  - las comparaciones se hacen A/B con 5 ejecuciones, como en el commit 9a8800b: en Home el FCP baja de 3,50 a 2,44 s y el LCP de 4,26 a 3,42 s;
  - en `/study/korean` la diferencia entra en el ruido.
- **LCP < 2,5 s no alcanzado:** el primer render depende del JS de React (`react-dom` ocupa 178 KB del chunk de entrada). Llegar ahí exigiría prerenderizar el HTML, un cambio de arquitectura que queda fuera de esta fase.
- **Objetivo de precache de 900 KB no alcanzable** sin dejar fuera de línea pantallas del camino diario: el JS y el CSS de arranque ya suman unos 668 KB.

**Pasa a 9.5 la división de `app.css` por ruta** (264 KB de origen). Se hará al migrar cada pantalla legada a primitivas y Tailwind, borrando su CSS componente a componente. Mover reglas en bloque cambiaría la cascada en estados que la red visual no cubre, como sesiones, resultados y diálogos.

**Diferencia visual revisada y aceptada:** la tarjeta del radar GKS en Home mide 1 px más a 1024 px, en ambos temas, por el orden en que se registran las `@font-face`. Las demás 298 capturas son idénticas.

## 9.3 · Tokens y tipografía (2026-11-18)

**Suelo de 12 px de verdad:**
- `typography-floor.test.ts` también revisa los mínimos de `clamp()`, el shorthand `font:` y los tamaños arbitrarios de Tailwind en los TSX. Detectó 4 declaraciones de 8–10 px.
- **Barra inferior:**
  - las etiquetas ya no bajan a 8–9 px en móvil;
  - por debajo de 480 px cada elemento muestra su icono y solo la sección actual enseña su etiqueta de 12 px, en un hueco más ancho (decisión del responsable);
  - los demás nombres siguen para lectores de pantalla;
  - desde 480 px caben las cinco etiquetas.
- **Otros textos pequeños:**
  - chips de categoría de la entrevista: mínimo 12 px;
  - textarea del chat: 16 px (antes 10 px; iOS amplía la página en campos de menos de 16 px);
  - `<small>`: nunca menos de 12 px dentro de texto de 14 px.
- **Pruebas:**
  - e2e: las etiquetas miden al menos 12 px y no se cortan a 280, 320, 390 y 480 px en ninguna sección;
  - matriz de dispositivos: el texto de menos de 12 px baja de 94 elementos por teléfono a 0, sin overflow.

**Capas (`z-index`):**
- `tokens.css` reúne el mapa completo de capas, con nombre y valor.
- Los 21 `z-index` globales lo usan, con los mismos valores. Solo las capas locales de −1 a 3 siguen como literal.

**Escala tipográfica:**
- 444 tamaños en `rem` que coincidían con un paso de la escala usan `--text-xs` a `--text-xl`. Los valores calculados no cambian.
- Los `px` se quedan como están: entre 900 y 1599 px la raíz mide `clamp(18px, 1.25vw, 19px)` y el chrome usa `px` a propósito.
- Un primer intento que también convirtió los `px` agrandó la navegación de escritorio de 12 a 13,5 px. Lo detectó la red visual y se deshizo.
- `DESIGN.md` lo recoge como «The Desktop Root Rule».

**Ratchets nuevos** (`design-tokens.test.ts`):
- las capas por encima de 3 usan un token `--z-*`;
- solo se permiten los 24 anchos de media query en uso, y se irán quitando según converjan los layouts;
- los colores literales no pueden pasar de 1.454.

**Pasa a 9.5/9.6:**
- la convergencia de breakpoints (23 anchos);
- la reducción de los overrides de tema (308/51) y de los colores literales;
- las container queries.

Se harán al reescribir cada componente con primitivas y tokens semánticos; los ratchets impiden que crezcan entretanto.

**Capturas:** el commit ebdb0de actualizó la base visual tras revisar los cambios (navegación, chips y `<small>` en teléfonos, horizontal y tablet). Los commits de tokens dejan las 300 capturas idénticas.
