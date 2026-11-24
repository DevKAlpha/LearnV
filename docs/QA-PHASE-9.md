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

## 9.4 · Iconos, SVG y marca (2026-11-21)

**Un solo sistema de iconos:**
- `AppIcon` pasa de 19 a 36 iconos sobre la misma geometría (rejilla de 24, trazo 1,9, remate cuadrado):
  - flechas (derecha, izquierda, abajo, externa y tendencia a la baja), check, cerrar, estrella, racha, play, stop y reloj;
  - los cinco iconos de estadística de `JourneyStatArt` (calendario, logro, libro abierto, cronómetro y gráfico), que ahora son `AppIcon` dentro de su marco.
- Los iconos se guardan como datos de trazado y no como ramas JSX. Los círculos y rectángulos se convierten a `path`, y se conserva la separación original en elementos.
- Comparación píxel a píxel de los 19 iconos anteriores, antes y después, a 96 px: 0 píxeles distintos.
- Desaparecen los 11 overrides de trazo por componente (1,7–2 y `shape-rendering` en un media query). Todos los iconos dibujan a 1,9; solo la variante `app-icon--glyph` engrosa a 2,4.
- **Glifos:**
  - 158 glifos de interfaz (→ ↗ ← ↓ ↻ ✓ × ★ ■ ▶ ◷ ↺ 🔥 🔊 🔒) pasan a `AppIcon`, en 50 ficheros;
  - dentro de texto usan `app-icon--glyph`, una caja de 1,15 em con trazo 2,4 centrada en la altura de mayúsculas. Así igualan el tamaño y el peso del glifo en Manrope negrita y heredan el color del texto;
  - una primera versión a 1 em y trazo 1,9 dejaba las flechas pequeñas y finas frente al glifo original. La red visual lo detectó y se corrigió (también el trazado de `external`, que pasa de 10 a 13 unidades);
  - quedan como texto los ornamentos del libro (✦, ◆, ◇, ⌁, ○, −/+), siempre dentro de `aria-hidden`.
- **Nombres accesibles:**
  - el h1 de Home pierde su `aria-label` con emoji: su nombre sale de los tres `span` con su `lang`;
  - en el easter egg del perfil, los emoji quedan fuera del texto `aria-live`.
- **Test nuevo** (`icon-glyphs.test.ts`):
  - recorre el AST de todos los TSX y falla si un glifo de icono aparece en JSX sin un antecesor `aria-hidden`;
  - también falla si un `aria-label` contiene emoji;
  - detectó 6 casos que ya se han corregido.

**Marca:**
- `src/shared/ui/brand-tulip.ts` es la única fuente del tulipán, con dos tamaños ópticos:
  - el de 72 × 82 para `BrandMark` y el loader;
  - el tile de 64 × 64, simplificado para 16 px, para `favicon.svg`, `DynamicFavicon` y los PNG de la PWA.
- **Loader:** `index.html` deja un marcador y el plugin `learnv-brand-tulip` de `vite.config.ts` inserta el SVG. Si el marcador falta, el build falla.
- **Iconos de la PWA:**
  - `node scripts/brand-icons.mjs` regenera `favicon.svg` y los PNG con el Chromium de Playwright, sin dependencias nuevas;
  - `icon-192` e `icon-512` salen idénticos byte a byte a los anteriores;
  - el maskable y el `apple-touch-icon` llenan el lienzo de borde a borde, con el tile a 0,76 dentro de la zona segura (radio 25,4 de 25,6).
- **Test** (`brand-tulip.test.ts`):
  - `favicon.svg` coincide con su generador;
  - ningún otro fichero dibuja el tulipán;
  - el marcador del loader existe;
  - el anillo de progreso se limita a 0–100.
- **`theme-color`:**
  - una meta por `prefers-color-scheme` (`#fffaf1` y `#140b19`), de modo que el chrome del navegador sigue al sistema antes de que se ejecute ningún script;
  - una elección explícita del usuario pinta las dos metas, y al volver a seguir al sistema cada una recupera su color;
  - test jsdom nuevo para `ThemeProvider`.

**Ilustraciones:**
- svgo no encuentra nada que optimizar: las 23 escenas ya estaban optimizadas.
- **Ratchet de paleta** (`illustration-palette.test.ts`): como máximo 42 colores por escena del libro y 18 por escena de la ruta, y al menos un contorno de tinta por debajo del 35 % de luminosidad.
- Los tests existentes ya cubrían `viewBox`, la ausencia de `<text>`, `<image>` y filtros, y los presupuestos.
- **Variantes oscuras: no se publican (decisión del responsable).** Se probaron tres mapas de paleta deterministas:
  1. Bajar la luminosidad HSL: las cremas y la piel salen naranja saturado.
  2. Mezclar con un violeta de anochecer: el sol, el papel y la piel se vuelven grises.
  3. Escalar RGB: conserva los tonos, pero oscurece la piel de la lectora y apaga el sol.

  Las tres cambian la estética de las escenas, que esta fase debe conservar. En tema oscuro, las escenas siguen como páginas iluminadas del libro, igual que en `main`. Alternativas: variantes oscuras dibujadas a mano o un atenuado leve solo de fondos, si el responsable lo pide.
- Pendiente: pasar a variables la tinta fija de `BrandMark` y de `InterviewScene` (sin cambio visual; va con las primitivas de 9.5).

**Pruebas y presupuestos:**
- `interview-polish.test.tsx` llevaba roto desde 9360e8c (9.3): esperaba `font-size: 1rem` y la hoja ya usa `var(--text-base)`. Ahora comprueba el token y que `--text-base` vale `1rem`.
- Vitest: 997/997 en verde, lint sin avisos y arquitectura validada.
- **JS de arranque:** de 392.806 B / 129.155 gzip (HEAD) a 393.456 B / 129.886 gzip.
  - Coste del sistema de iconos: +650 B en crudo y +731 B en gzip.
  - Pasar el mapa de iconos de JSX a datos de trazado ahorra unos 2 KB en crudo, pero no en gzip.
  - Quedan 114 B gzip bajo el límite de 130.000. 9.5 debe recuperar margen al dividir `app.css` y las páginas heredadas.
- CSS de arranque: 282.701 B / 53.131 gzip (+45 B por la variante `app-icon--glyph`).

**Revisión visual y de dispositivos:**
- **Red visual:** 175 de 300 capturas cambian, en 12 rutas. Se revisaron recortes de antes y después de Home, GKS, Perfil, Repaso, Hangul, tests, entrevistas y el simulador, en claro y oscuro. Los cambios son:
  - glifos convertidos en SVG del mismo tamaño y peso;
  - iconos del chrome a trazo 1,9 (tema, navegación y emblemas);
  - iconos de estadística del perfil con la geometría de `AppIcon`;
  - páginas de 1 a 4 px más bajas, porque desaparece la altura de línea de la fuente de reserva que pintaba los glifos ↗ → ✓.
- Se aceptó la nueva base y una segunda pasada da 300/300. Smoke y red visual juntos: 401/401.
- **Matriz de dispositivos (150 combinaciones):** sin overflow ni errores, y ningún texto de menos de 12 px.
  - Al quitar esa altura de línea, «Repasar ahora →» (Home) bajó de 24 px. Ahora tiene `min-h-6` y los objetivos de menos de 24 px vuelven a la línea base de 9.0 en los 10 proyectos.
  - El bloque flotante y los objetivos de menos de 44 px siguen para 9.6.

## 9.5 · Componentes, estados y CSS por pantalla (2026-11-22)

**JS de arranque: React Router de producción.**
- React Router 7 publica `dist/production`, sin avisos de desarrollo, pero su `exports` solo apunta a `dist/development`. El build de producción aplica un alias al especificador `react-router` para usar la entrada de producción.
- El JS de arranque baja de 393.456 B / 129.886 gzip a 392.157 B / 129.365 gzip, y el margen pasa de 114 a 635 B.
- `startup-budget.mjs` falla si la build de desarrollo vuelve al grafo de arranque.

**`app.css` dividido por pantalla:**
- Unas 900 reglas (100 KB) que solo coinciden con DOM de una pantalla diferida pasan a 15 hojas en `src/styles/routes/`.
- Cada hoja se importa la primera en su módulo diferido, de modo que queda justo detrás de `app.css` en la cascada. Lo fija `route-sheets.test.ts`.
- **Criterio para mover una regla** (análisis con sourcemaps y postcss):
  1. Cada alternativa del selector, también los argumentos de `:is()`/`:where()`, contiene una clase que solo renderiza un chunk diferido y que ningún módulo de arranque menciona.
  2. Ninguna regla posterior con la misma especificidad, ni de `app.css` ni de otra hoja, puede sobrescribir el mismo elemento en una propiedad compartida.

  El detector se afinó tres veces con fallos reales de la red visual:
  - la especificidad de `:is()` es el máximo de sus argumentos, no la suma;
  - un selector de atributo como `[class$="-card"]` puede coincidir con el mismo elemento;
  - `.page { padding }` gana a `.language-study-page`, porque el elemento lleva las dos clases.
- **Comprobación:** los estilos calculados de cada elemento (más de 70 propiedades) coinciden con la build anterior en 16 rutas y 6 estados interactivos (chat abierto, salida del test, simulador escrito, test de nivel, recorrido y fuentes del radar), en los dos temas y a 390 y 1280 px. Las 300 capturas no cambian.
- **CSS de arranque:** de 282.701 B / 53.131 gzip a 199.202 B / 40.196 gzip. El objetivo del plan (≤ 260 KB) queda superado.
- El presupuesto baja a 205.000 / 41.400 B (medido + 3 %). Los ratchets de colores, anchos, tipografía y overrides de tema leen también `styles/routes`.

**Lighthouse móvil, A/B con el mismo script** (`PERF_RUNS=5`, mediana; final de 9.4 en un worktree contra la build actual):

| Ruta | FCP 9.4 → 9.5 | LCP 9.4 → 9.5 | Bytes 9.4 → 9.5 |
| --- | --- | --- | --- |
| `/` | 2,36 → 2,36 s | 3,42 → 3,34 s | 288 → 276 KB |
| `/study/korean` | 3,06 → 2,52 s | 3,98 → 3,35 s | 360 → 282 KB |
| `/tests/en/en-reading-01` | 2,52 → 2,73 s | 3,79 → 3,94 s | 374 → 390 KB |
| `/profile` | 2,22 → 2,73 s | 3,21 → 3,56 s | 281 → 325 KB |

- Mejora clara solo en `/study/korean`.
- En el resto, la diferencia está dentro del ruido de esta máquina. Una pasada anterior de la build actual dio en `/profile` 2,20 s / 3,19 s y 269 KB.
- El TBT sigue dominado por la tarea «Unattributable» de 1–2 s, así que no se compara.
- El LCP < 2,5 s sigue fuera de alcance sin prerender (react-dom: 174 KB).

**Estados:**
- **Hover:** los 26 `:hover` sin guarda van dentro de `@media (hover: hover)`, en su sitio. En táctil, una tarjeta u opción pulsada ya no se queda con el aspecto de hover.
  - Las listas mixtas se separan para que el foco y el estado abierto de los disparadores de biblioteca y tablero sigan valiendo en todas partes.
  - Lo fija `hover-guard.test.ts`.
- **Movimiento reducido:**
  - Desaparece el corte global que ponía todas las transiciones a 0,01 ms.
  - Cada una de las 46 reglas cuya transición mueve algo (transform, posición, tamaño o espaciado) tiene detrás una gemela con `prefers-reduced-motion: reduce` que solo conserva color, opacidad y sombra.
  - El cambio de estado sigue ocurriendo, sin desplazamientos. Las animaciones con keyframes siguen cortadas de forma global.
  - Comprobado en el navegador: el lanzador del chat pasa de `transform 0.18s, box-shadow 0.18s` a `box-shadow 0.18s`.
  - Lo fija `reduced-motion.test.ts`.
- **Sin animación de layout:**
  - El hover de los campos del perfil desplaza el texto con `transform`, en vez de animar `padding-left`.
  - La barra inferior pierde un `will-change` permanente; sigue en su capa por `translateZ(0)`.
  - Las 6 barras de progreso mantienen la transición de `width`: con `scaleX` se deformarían sus extremos redondeados.
- **Esqueletos:** `LoadingSkeleton` sustituye los cuatro «Preparando contenido…» (plan del día, apoyo de Estudiar, catálogo de certificados y guía).
  - Es una tarjeta de papel tenue que reserva el sitio, con `role="status"`.
  - Se tiñe con `--fg`/`--edge` (`--ink` es oscura en los dos temas). Revisada en claro y oscuro.

**Primitivas compartidas** (`styles/tailwind-primitives.css`, con `@utility`):
- `ui-btn`, `ui-chip`, `ui-panel` y `ui-field` contienen solo lo común: forma, altura táctil de 44 px, borde de tinta, anillo de teclado y cursor `not-allowed` si está desactivado.
- Tamaño, color y opacidad de desactivado siguen en cada uso.
- Sustituyen 42 cadenas de clases en 21 componentes. Los estilos calculados no cambian.
- `primitives.test.ts` impide volver a escribir la receta completa.

**Fallos encontrados al endurecer:**
- **Home:** las cuatro tarjetas bajo el pliegue usaban `content-visibility: auto` con un único marcador de 240 px.
  - Las capturas de página completa las guardaban vacías, así que la red visual nunca comparó su contenido.
  - La altura de la página dependía del tiempo de carga y saltaba al hacer scroll.
  - Se quitó, se aceptaron de nuevo las 20 capturas de Home tras revisarlas (ahora con contenido) y `content-visibility.test.ts` impide un uso nuevo sin decidirlo.
- **Hangul:** el teclado decorativo y el `select` «Final» atravesaban el borde de la tarjeta hasta unos 430 px de ancho. Un ancestro los recortaba, así que la página no tenía scroll y el smoke no lo veía.
  - Ahora los paneles usan una columna `minmax(0, 1fr)`, las teclas pueden encoger y los `select` llenan su pista. En escritorio miden lo mismo.
  - El test de smoke por ruta también falla si un elemento de `main` sobrepasa el borde fuera de un contenedor con scroll.
- **Textos largos y zoom:** las 15 rutas, en es/en/ko, a 280, 320 y 640 px (1280 al 200 %), ya no dejan nada fuera de la pantalla.
- **Colores forzados:** revisados Home, Estudiar, una sesión de test y Perfil. Se ven bordes, iconos, navegación y progreso. Los enlaces con aspecto de botón aparecen como texto de enlace, que es lo estándar en ese modo.

**Pruebas:**
- Vitest 1.126/1.126, lint limpio, smoke y red visual 401/401.
- Matriz de dispositivos igual que en 9.4: sin overflow ni errores, sin texto de menos de 12 px.
- Pendientes para 9.6: el bloque flotante (6–9 rutas en móvil) y los objetivos de menos de 44 px.

**Queda fuera de 9.5 (decisión documentada):**
- **Reescribir en Tailwind las páginas heredadas** (GksPage, TestSessionPage, WrittenSimulatorPage, chat, tablero y guía cultural). Su CSS ya no está en el arranque: cada una carga su hoja. Reescribirlas cambiaría muchos píxeles sin beneficio para el usuario. Se hará pantalla a pantalla cuando haya cambios de producto en ellas, con las primitivas.
- **Bajar los overrides de tema** (308 oscuros / 51 claros). Exige pasar componentes a tokens semánticos con revisión visual uno a uno; los ratchets impiden que crezcan. Pasa a 9.6/9.7 junto con el contraste de axe.

## 9.6 · Adaptación a dispositivos (2026-11-23)

**Matriz de dispositivos (150 combinaciones de ruta y dispositivo), de 9.5 a 9.6.** Desde esta etapa sus objetivos son aserciones por defecto: `DEVICES=lenient` solo mide.

| Proyecto | Flotante tapa | Objetivos < 24 px | Objetivos < 44 px |
| --- | --- | --- | --- |
| iphone 393×659 | 3 → 0 | 14 → 0 | 180 → 0 |
| iphone-se 320×568 | 9 → 0 | 9 → 0 | 176 → 33 |
| fold 280×653 | 6 → 0 | 7 → 0 | 229 → 33 |
| pixel 412×839 | 0 → 0 | 14 → 0 | 175 → 0 |
| iphone-landscape 734×343 | 5 → 0 | 17 → 0 | 148 → 0 |
| pixel-landscape 863×360 | 5 → 0 | 17 → 0 | 153 → 0 |
| ipad 768×1024 | 2 → 0 | 17 → 0 | 153 → 0 |
| ipad-landscape 1024×768 | 0 → 0 | 15 → 0 | 137 → 0 |
| desktop-1920 / 2560 | 0 → 0 | 17 → 0 | (puntero fino) |

En todas las combinaciones: sin overflow, sin texto de menos de 12 px y sin errores de consola. Los 33 objetivos de menos de 44 px en SE y fold son las tres opciones de idioma, que a 359 px o menos se quedan en 36 px de ancho junto al logo, el tema y la ayuda (36 px supera el mínimo AA de 24 px).

**Herramientas flotantes:**
- **Móviles pequeños o bajos** (hasta 760 px de alto o 359 px de ancho, y en horizontal):
  - tablero, biblioteca y entrevista se pliegan tras un único botón de 52 px (`FloatingTools`, con `aria-expanded`);
  - se cierra con Escape o tocando fuera, pero nunca mientras está abierto el diálogo de una herramienta;
  - abierto, despliega las herramientas en columna, o en fila en horizontal.
- **Tablet en vertical:** las herramientas tienen su propio margen de 88 px, como en escritorio, y ya no tapan el borde de las tarjetas.
- **Medida:** la matriz cuenta el titular por sus líneas de texto, no por su caja de ancho completo.

**Móvil en horizontal (340–500 px de alto):**
- La barra inferior pasa de 78 a 54 px, con icono y etiqueta en línea; los elementos siguen midiendo 44 px.
- Se compactan la línea de capítulo y el relleno superior.
- Titulares con tope de `clamp(1.6rem, 7vh, 2.1rem)`.
- A 844×390, el titular de Documentos cabe sobre la barra y el enunciado de una práctica empieza en y=302 en vez de 378.

**Táctil** (`pointer: coarse`; `touch.css` para las clases heredadas y `pointer-coarse:` de Tailwind en los componentes con utilidades):
- Todos los controles miden 44 px.
- A 359 px o menos, la barra gana ancho (márgenes de 4 px, sin huecos): los iconos inactivos llegan a 44 px y la etiqueta activa cabe en es/en/ko a 280 y 320 px.
- Con cualquier puntero, los enlaces sueltos llegan a 24 px (WCAG 2.5.8).

**Pantallas estrechas:**
- Hasta 359 px, los titulares escalan con el ancho (`min(2.25rem, 11.5vw)`) y cortan de forma normal. «Everything» ya no se parte junto al emblema del héroe; antes se partía a 280 px en inglés, también en 9.5.
- Los titulares en coreano usan `word-break: keep-all`.

**Teclado, muesca y giro:**
- El viewport pide `interactive-widget=resizes-content` (Chromium y Firefox): el teclado encoge la maquetación y el chat y los campos quedan visibles.
  - En móvil táctil, la barra y las herramientas se ocultan mientras un campo de texto tiene el foco.
  - WebKit ignora esa clave y lo anota como error de consola. Rompió la matriz de iPhone/iPad en d26ed82; b067c6e lo filtra como aviso conocido.
- Las capas de biblioteca, tablero, guía y salida de práctica rellenan `max(su relleno, safe area)` por cada lado, y los diálogos a pantalla completa restan lo mismo.
  - Sin muesca miden igual que antes.
  - Con 47/34 px emulados por CDP, quedan entre ambos (test de smoke).
- `body` y el shell usan `100dvh`, y el manifest permite girar (`orientation: any`).

**Pantallas grandes (1600 px o más):**
- La escala de lectura sigue de 19 a 22 px, en vez de volver a 16 px, y el shell y la página crecen con ella (67,4 rem / 59 rem).
- El chrome en px no cambia.
- Home pone el plan de hoy junto a las tarjetas de ciclo GKS y palabra del día.
- El texto corrido se corta a 75 caracteres.
- **GKS sigue a una columna:** el radar y la línea temporal están maquetados para el ancho completo y a media página se apretarían.

**Impresión:**
- `print.css` entra con un `link media="print"`, así que el CSS de arranque no cambia.
- Sin chrome ni herramientas, tinta sobre blanco desde cualquier tema, URL visibles en los enlaces externos y sin cortes dentro de tarjetas o titulares.
- Los `<details>` se abren al imprimir y se cierran después.
- Tests: PDF del laboratorio y del checklist en tema oscuro (smoke) y un test jsdom.

**Tablero en táctil:**
- El asa de arrastre usa drag and drop de HTML5, que los navegadores táctiles no ofrecen. El camino táctil son el `select` de estado y el botón de siguiente paso de cada nota.
- Test en un móvil emulado: un documento del checklist pasa a «en curso».
- No se añadió arrastre táctil: sería una funcionalidad nueva.

**Presupuestos:**
- La guía de la app carga al primer uso (`AppGuideDialog`, dentro de los chunks núcleo del service worker): −797 B gzip de JS y −2,8 KB de CSS. El CSS se movió con el análisis de cascada de 9.5, y los estilos calculados de la ventana abierta coinciden con 9.5.
- Se eliminaron 18 reglas muertas (`.home-plan-drawer` y la clase base `.program-card`): −2,6 KB.
  - Un primer intento con regex borró además una regla `:is()` mixta.
  - La red visual lo detectó en oscuro antes del commit y se rehízo con expansión de `:is()`.
- **JS de arranque:** 391.015 B / 129.203 gzip (límite 130.000).
- **CSS de arranque:** 203.913 B / 40.818 gzip (límite 205.000 / 41.400).

**Capturas:** la red visual se revisó y aceptó por partes:
- fold, SE y horizontal: el bloque plegado, los titulares y la barra compacta;
- tablet: el margen de las herramientas;
- 1920 y 2560: la escala, Home a dos columnas y la medida de lectura;
- las rutas con enlaces de 24 px.

Las 300 capturas y los 105 tests de smoke pasan (405/405).

**Fallos propios corregidos en la etapa:**
- d26ed82 rompió la matriz WebKit; lo arregla b067c6e.
- 41ededa añadió el ancho 1600 sin el ratchet de anchos; lo arregla 4465c52.

**Pendiente o fuera de alcance:**
- Container queries y convergencia de breakpoints. Las piezas se ven bien en todos los anchos medidos y los ratchets impiden que crezcan los anchos.
- Prueba en dispositivos reales. Todo lo anterior es emulación: viewport, toque, puntero, safe areas por CDP y WebKit de Playwright.

## 9.7 · Accesibilidad y cierre (2026-11-24)

### Contraste

**Antes:** axe tenía `color-contrast` desactivado. Al activarlo salieron 98 nodos en 390 y 1280 px: 96 en oscuro y 2 en claro.

**Método:**
- **axe** en las 15 rutas, los dos temas y dos anchos.
- **Escaneo propio por píxeles** para lo que axe deja «incomplete» (3.074 nodos, por degradados, pseudoelementos y cristal):
  - oculta el texto (o el icono), captura su caja y compara el color con cada píxel;
  - usa la mediana, porque el percentil 10 incluye el borde de tinta;
  - los iconos se miden a 3:1.
- Los elementos que viven en `<details>` cerrados se midieron abiertos.

**Causas y arreglos:**
- **Rellenos de acento sin color de texto** (50 reglas: números de tarea, pastillas, insignias, chips de cristal claro, checks en pseudoelementos):
  - de noche heredaban el texto claro del tema, con contraste de 1,4 a 2,5:1;
  - ahora declaran `color: var(--ink)`, que es oscuro en los dos temas;
  - el tema claro no cambia.
- **Enlaces con `text-ink`:** la regla `a { color: inherit }` sin capa ganaba a la utilidad. Pasa a `@layer base`.
- **Preparación de la entrevista** (`interview-preparation.css`) y las etiquetas de sus tarjetas usaban `--ink` como color de texto sobre papel nocturno (1,01:1). Usan `--fg`.
- **Tokens nuevos:**
  - `--green-fill`: verde que lleva tinta; de día es una tinta más clara (5,8:1).
  - `--green-strong`: verde bajo checks blancos; de noche, `#52784d`. Sustituye un override oscuro.
  - `--accent-text`: terracota profunda de día, orquídea de noche. Corrige el naranja de 2,5:1 en «Apoyo cuando lo necesites».
  - `--test-accent-text`: el acento de la ruta, mezclado al 75 % con `--fg`.
- **Héroe de entrevista:** su atardecer solo se ve de noche, porque el tema claro pinta el suyo. Usa paradas más profundas de los mismos tonos y el texto blanco pasa de 1,4–4:1 a 5:1 o más.
- **Etiqueta de idioma de la ruta coreana** (tema claro): el rosa, profundizado un 10 % con tinta, lleva blanco a 5:1.

**Después:**
- axe: 0 violaciones en 390 y 1280 px, en las 15 rutas y los dos temas.
- El smoke mantiene `color-contrast` activado.
- El escaneo por píxeles solo deja casos que pasan por mediana, más el `✦` decorativo del folio (`aria-hidden`, adorno).

**Ratchets bajados:** overrides oscuros de 308 a 301 y literales de color de 1.454 a 1.442.

### Landmarks

La regla `region` de buenas prácticas marcaba el grupo de herramientas flotantes en todas las rutas. Ahora es un `<aside>` etiquetado «Herramientas». Con WCAG 2.2 AA y las buenas prácticas, axe da 0 violaciones en las 15 rutas y los dos temas.

### Lighthouse antes y después

Móvil con throttling simulado, mediana de 5. Las dos builds se midieron en la misma sesión con `scripts/perf-report.mjs`. «Antes» es el final de la Fase 8 (`539c4f1`, la línea base de 9.0), compilado en un worktree con sus propias dependencias.

| Ruta | Puntuación | FCP | LCP | CLS | Bytes | Peticiones |
| --- | --- | --- | --- | --- | --- | --- |
| `/` | 58 → **67** | 3.49 → **2.35 s** | 4.13 → **3.30 s** | 0 → 0 | 407 → **277 KB** | 47 → 58 |
| `/study/korean` | 80 → 81 | 3.36 → **2.96 s** | 3.72 → 3.67 s | 0 → 0 | 396 → **348 KB** | 30 → 41 |
| `/tests/en/en-reading-01` | 82 → 81 | 3.02 → **2.81 s** | 4.08 → 4.24 s | 0 → 0 | 413 → 413 KB | 29 → 43 |
| `/profile` | 83 → **90** | 3.03 → **2.15 s** | 3.57 → **3.19 s** | 0 → 0 | 351 → **270 KB** | 36 → 48 |

**Lectura:**
- El FCP baja en las cuatro rutas.
- El LCP baja en Home y Perfil. En las otras dos rutas la diferencia queda dentro del ruido (±0,4 s).
- Hay más peticiones porque el JS y el CSS se dividen por ruta; son más pequeñas y se sirven por HTTP/2.
- El TBT no se usa: la tarea «Unattributable» de esta máquina (9.2) lo hace variar de 160 a 1.900 ms con la misma build.
- **LCP < 2,5 s no alcanzado:**
  - En Home el LCP es la escena de la portada: 1,7 s de retraso de render, de los que 1,5 s son la tarea «Unattributable» y 0,9 s estilo y layout.
  - En la práctica de inglés es el `h1` de la pregunta, que espera al JS de la ruta.
  - Bajarlo exige prerenderizar el HTML, un cambio de arquitectura.

### Presupuestos (9.0 → 9.7)

| Recurso | 9.0 | 9.7 |
| --- | --- | --- |
| JS de arranque | 390.816 B (129.295 gzip), 1 chunk | 391.017 B (129.214 gzip), 8 chunks |
| CSS de arranque | 377.826 B (81.037 gzip) | **204.844 B (40.984 gzip)** |
| Precarga del service worker | 90 ficheros, 2,14 MB | 88 ficheros, 1,59 MB |

El CSS de arranque queda a 156 B de su presupuesto (205.000).

### Auditoría final (impeccable `audit`): 16/20, Good

| # | Dimensión | 9.0 | 9.7 | Hallazgo clave |
| --- | --- | --- | --- | --- |
| 1 | Accesibilidad | 3 | **4** | axe con contraste: 0 violaciones en los dos temas; contraste por píxeles donde axe no llega; landmarks completos. |
| 2 | Rendimiento | 2 | **3** | CSS de arranque −46 %, FCP de −0,2 a −1,1 s, sin cristal en superficies que se desplazan. LCP aún en 3,2–4,2 s. |
| 3 | Temas | 2 | 2 | El oscuro ya pasa contraste, pero siguen 301/51 overrides y 1.442 literales; el detector marca 1.010 colores fuera de paleta. |
| 4 | Responsive | 2 | **4** | Matriz estricta de 150 combinaciones sin fallos; 24 px con cualquier puntero y 44 px en táctil; safe areas, teclado, giro, pantallas grandes e impresión. |
| 5 | Integridad | 2 | **3** | Un sistema de iconos, un tulipán, primitivas y hojas por ruta. Siguen 327 radios y 242 tamaños fuera de escala. |

- **Objetivo de 18/20 no alcanzado.** Faltan los temas (overrides a tokens) y el LCP.
- **Hallazgos:** P0 0 · P1 1 (LCP) · P2 4 (overrides, margen de CSS, escala, breakpoints) · P3 1 (opciones de idioma de 36 px a 359 px o menos).
- **Detector:** 1.621 avisos (1.637 en 9.0).
- **Informe completo:** `.impeccable/audit/2026-11-24T17-53-39Z__src.md` (local).

### Reducción de overrides de tema: no hecha

- Un análisis de reglas `[data-theme]` cuyas clases ya no existen en el código (expandiendo `:is()`) no encontró ninguna muerta.
- Bajar de 301 exige convertir componentes a tokens semánticos y revisar cada uno en la red visual. Es el siguiente trabajo recomendado (`$impeccable polish`).
- Hasta entonces, los ratchets impiden que crezcan.

### Verificación

- Vitest 1.141/1.141, lint, `tsc` y arquitectura.
- Smoke y red visual: 406/406.
  - Se revisaron y aceptaron 34 capturas nocturnas de entrevistas, inglés, coreano y simulador escrito: chips en tinta, héroe más profundo y preparación legible.
  - Las demás diferencias de contraste quedan dentro de la tolerancia de la red visual.
- **Matriz de dispositivos estricta:** 150/150 en dos ejecuciones seguidas. Una ejecución anterior dio 149/150 y no guardé qué combinación falló.
- **Revisión «manual» a 280, 390, 844×390, 1024, 1920 y 2560 en los dos temas:** se hizo sobre las capturas de la red visual, no en una sesión de Chrome a mano.
- **Arrastre en el tablero con toque sintetizado en WebKit:** no se hizo. El asa es drag and drop de HTML5. El camino táctil (`select` de estado) está probado en Chromium con emulación táctil (9.6).

### Pendiente al cerrar la Fase 9

- **LCP < 2,5 s:** prerenderizado del shell y de Home.
- **Overrides de tema a tokens:** 301 oscuros, 51 claros.
- **Margen de CSS de arranque:** llevar a su pantalla las reglas que solo usa una ruta.
- **Escala:** radios y tamaños sueltos.
- **Breakpoints:** convergencia y container queries.
- **Prueba en dispositivos reales.**
- **Decisiones del responsable:** variantes oscuras de las ilustraciones, versiones mayores de GitHub Actions, eyebrows, React 19.3 (+30 KB sobre el presupuesto) y el fichero `VERSION`.
