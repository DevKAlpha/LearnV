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
