# Historia 64 · Barras de scroll y cursor del diario

Implementación: **29 de noviembre de 2026**, rama `feature/phase10-learning-reform` (Fase 10.8). La identidad visual (DESIGN.md, «The Tulip Travel Journal») no cambia.

## Barras de scroll (`src/styles/scrollbars.css`)

- **Una regla para los dos temas:**
  - `:root { scrollbar-color: color-mix(in srgb, var(--fg) 55%, transparent) transparent }`;
  - `scrollbar-color` se hereda, así que cubre todos los contenedores;
  - sin colores literales ni overrides de tema.
  - El plan proponía `--color-border-strong`, pero en el tema oscuro ese token sigue siendo tinta oscura y el pulgar desaparecería; `--fg` es el color de texto de cada tema.
- **Contenedores internos y capas** (chat, biblioteca, tablero, diálogos, tablas): `scrollbar-width: thin` con `:where(body) :where(*)`, de especificidad cero. La barra de la página conserva su ancho normal.
- **Bajo un puntero que pasa por encima** (`@media (hover: hover)`), el pulgar del área sube al 75 %.
- **Alternativa WebKit:** `::-webkit-scrollbar`, solo dentro de `@supports not (scrollbar-color: auto)`.
- **Alto contraste:** con `forced-colors: active` vuelven las barras del sistema (`scrollbar-color` y `scrollbar-width` en `auto`).
- **Carga:** diferida, con el chunk que se monta cuando el navegador está libre (`IdleEnhancements`), como la hoja de temporada.

`src/styles/scrollbars.test.ts` comprueba:
- que ninguna hoja ni componente oculta una barra (`scrollbar-width: none`, `::-webkit-scrollbar` sin ancho);
- que el pulgar sale del token y no lleva literales;
- que el contraste es al menos 3:1 sobre la página y el papel de los tres perfiles de tema (base, claro y oscuro); el mínimo medido está por encima de 3,8;
- dónde viven la alternativa WebKit, `forced-colors` y `:hover`.

## Cursor del diario

- **Dibujos** (`src/shared/effects/cursor/cursor-svg.ts`, puro):
  - seis estados a 32 px, cada uno con su punto activo y el cursor del sistema como alternativa;
  - normal: flecha con borde de tinta;
  - enlace: flecha con la flor del tulipán de la marca;
  - agarrar: la flor abierta;
  - agarrando: el capullo cerrado;
  - ocupado: flecha con un anillo;
  - no permitido: círculo tachado.
  - Usan `TULIP.bloom` de `brand-tulip.ts`, sin copiar la forma.
  - `safePalette()` solo deja pasar colores simples (hex, `rgb()`), así que ningún token puede romper el atributo del SVG.
- **Colores** (`cursor.ts`):
  - se leen de los tokens del tema activo: relleno claro, borde oscuro y acento de marca, porque el cursor debe verse sobre superficies claras y oscuras;
  - se renuevan al cambiar `data-theme` o `data-season`.
  - Se aplican como `--cursor-*: url("data:image/svg+xml,…")` en `<html>`, con `html[data-cursor="on"]`. La CSP ya permite `data:` en `img-src`.
- **Reglas** (`src/styles/cursor.css`, diferida):
  - enlaces y controles llevan el cursor de enlace;
  - lo desactivado, el de no permitido;
  - `[draggable]` (las notas del tablero), agarrar y agarrando;
  - `aria-busy`, ocupado;
  - los fondos de diálogo y las respuestas bloqueadas mantienen la flecha;
  - **los campos de texto conservan el cursor del sistema**, para que el cursor de texto caiga exacto.
- **Capa animada** (`cursor-layer.ts`):
  - un `div` con `aria-hidden`, sin foco, con `pointer-events: none` y en `z-index: var(--z-cursor)` (nuevo token `--z-cursor: 600`);
  - halo suave sobre lo interactivo y destello al hacer clic, sin estela;
  - pide un fotograma solo mientras el ratón se mueve;
  - se oculta con el teclado, sobre campos de texto e iframes, con la pestaña oculta y con punteros que no son ratón.
- **Puerta** (`src/domain/models/cursor-plan.ts`): solo funciona si se cumplen todas las condiciones:
  - el ajuste nuevo `cursor` está activado (por defecto lo está; `learnv-effects-v1`, solo en el dispositivo);
  - los efectos visuales (celebraciones) están activados;
  - el dispositivo cumple `(hover: hover) and (pointer: fine)`;
  - no hay movimiento reducido ni colores forzados.
  - Si falla cualquiera, se mantiene el cursor del sistema sin tocar.
- **Carga:**
  - `IdleEnhancements` (antes `ReminderScheduler`) mira las media queries y, si el dispositivo puede mostrarlo, importa el módulo del cursor;
  - ese módulo sigue el ajuste de efectos con `watchCursor`: al desmarcar la casilla en Perfil, el cursor se apaga al instante.
- **Perfil > Efectos:** casilla «Cursor del diario», con una nota para quien usa un puntero grande o de color del sistema (el del diario tiene tamaño fijo).

## Presupuesto

- **JS de arranque:** 391.614 B (129.762 B gzip), +54 B gzip frente a 10.7; quedan 238 B.
  - Importar el store de efectos directamente desde el módulo diferido del cursor hacía que Rolldown separase `milestones` en un chunk de arranque propio (unos 250 B gzip más).
  - Se importa a través de `celebrate.ts`, que ya lo importaba; la nota está en el código.
- **CSS de arranque:** +5 B gzip por el token `--z-cursor`.
- **Chunks diferidos:** `IdleEnhancements` (2,0 KB) con `scrollbars.css` (0,7 KB), y `cursor` (4,9 KB) con `cursor.css` (2,1 KB).
- **Un fallo de carga de `IdleEnhancements` ya no rompe la app:** el `lazy()` cae en un componente vacío, porque recordatorio, barras y cursor son prescindibles.

## Hallazgo: islas diferidas fuera del precache (corregido)

La prueba de la PWA sin conexión falló de forma intermitente: 3 de 5 repeticiones.
- **Causa:** `IdleEnhancements` trae ahora CSS (las barras) y no estaba en el precache. Sin conexión, si el navegador no lo había descargado antes, su import fallaba y arrastraba la página.
- **Hueco mayor, de las Fases 10.6 y 10.7:** tampoco estaban precacheados `MotivationCard` (Inicio), `MissionsEntry` (Estudio), `MasteryMap` (páginas de idioma) ni `SocraticTutorPanel` (ciclo), aunque cuelgan de pantallas precacheadas.
- **Corrección:** todos entran en `CORE_CHUNKS` de `scripts/build-sw.mjs`, junto con el módulo del cursor. El precache pasa de 113 a 125 ficheros: 2.189 KB, 773 KB gzip, unos 59 KB gzip más.
- **La prueba sin conexión** abre ahora también Inicio (tarjeta del compañero) y `/study/english` (mapa de dominio). Pasa 5 de 5 veces seguidas.

## Verificación

- **Vitest:**
  - `cursor-plan.test.ts`: la puerta y el ajuste por defecto;
  - `cursor.dom.test.ts`: dibujos, paleta segura, valores con su punto activo, capa (halo, ocultación, destello, sin fotogramas en reposo, limpieza), arranque y parada, y el seguimiento del ajuste;
  - `scrollbars.test.ts`.
- **e2e (Chromium de escritorio):**
  - `data-cursor="on"`;
  - el cursor de la página y el de un botón empiezan por `url(`, y el de un botón cae en `pointer` como alternativa;
  - un `textarea` mantiene `auto` o `text`;
  - `scrollbar-color` está activo;
  - con el ratón sobre un botón, la capa se ve y `elementFromPoint` devuelve el botón: el clic llega a su objetivo;
  - con movimiento reducido emulado no hay cursor ni capa;
  - desmarcar la casilla de Perfil lo apaga al instante y lo guarda.
- **Matriz de dispositivos:** el cursor aparece solo con puntero fino. iPhone, Pixel, iPad y el plegable no tienen ni atributo ni capa; los escritorios de 1920 y 2560 px sí. Total: 170/170.
- **Smoke y red visual (`VISUAL=1`):** 439/439. Solo cambia `/profile` (20 capturas), por la casilla nueva en Efectos: revisada y aceptada. Chromium sin interfaz oculta las barras de scroll, así que no aparecen en las capturas.
- **Pendiente de revisión manual:**
  - el aspecto de las barras en Safari/WebKit de escritorio;
  - la nitidez de los cursores SVG en pantallas de alta densidad, que algunos navegadores rasterizan a 1x y podría pedir `image-set()`.
