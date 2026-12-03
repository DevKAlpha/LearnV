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

## Revisión del 3 de diciembre de 2026: visible desde la entrada

**Lo que vio el responsable en producción:** el puntero no cambiaba y las barras parecían las del navegador. La historia estaba desplegada, pero tenía tres fallos.

- **Puntero apagado con movimiento reducido.**
  - Windows activa `prefers-reduced-motion: reduce` cuando sus «efectos de animación» están apagados. Su Chrome lo reportaba así, y la puerta apagaba el cursor del todo.
  - **Corrección** (`cursor-plan.ts`): el movimiento reducido y los efectos apagados solo quitan la capa animada (halo y destello). El cursor del diario sigue, quieto y cambiando según lo que señala.
  - Siguen apagándolo el ajuste «Cursor del diario», un puntero táctil y los colores forzados.
  - `watchCursor` cambia entre apagado, quieto y animado al instante.
- **Puntero tarde.**
  - Se cargaba con `IdleEnhancements`, que espera a que se pinte la portada y el navegador quede libre: unos 3 s.
  - **Corrección:** `src/app/layout/journal-cursor.ts`, un vigilante de media queries de unos 200 B gzip en el arranque, lo inicia desde `App` al montar. El módulo del cursor sigue siendo diferido.
  - Medido en la build de producción: cursor activo a los 0,2–0,4 s.
- **Barras casi iguales a las del navegador, y tarde.**
  - Antes: tinta al 55 % sobre una pista transparente, cargada en reposo.
  - **Ahora**, con ratón o trackpad y sin colores forzados:
    - pastilla del color de marca (naranja en el tema claro, violeta en el oscuro) con borde de tinta de 2 px sobre una pista de papel;
    - 14 px en la página y 10 px en las áreas internas;
    - pulgar más oscuro al pasar el ratón.
  - Chromium y WebKit las dibujan con `::-webkit-scrollbar`. Firefox recibe los mismos colores con `scrollbar-color`, solo dentro de `@supports not selector(::-webkit-scrollbar)`, porque Chromium ignora los pseudo-elementos si `scrollbar-color` o `scrollbar-width` no están en `auto`.
  - Las pantallas táctiles conservan las barras superpuestas del sistema.
  - La hoja pasa al CSS de arranque.
- **Presupuesto.** Se borraron los desenfoques base de las barras fijas, que las reglas de tema ya anulaban desde `c28f64f`. El CSS de arranque queda en 204.315 B (antes 204.450), con las barras incluidas.
- **Pruebas:**
  - `cursor-plan.test.ts`: puerta quieta y animada;
  - `cursor.dom.test.ts`: arranque quieto y cambio entre modos;
  - `journal-cursor.dom.test.ts` (nuevo): arranque al montar, cambio de media query y limpieza;
  - `scrollbars.test.ts` reescrito: pastilla con borde desde tokens, sin `scrollbar-color` ni `scrollbar-width` fuera del bloque de Firefox, contraste de al menos 3:1 del borde y del pulgar de Firefox sobre la pista en los tres temas, y hoja en el arranque;
  - e2e: con movimiento reducido el cursor del diario está y la capa no.

## Revisión del 3 de diciembre de 2026: mano señaladora y colores que resaltan

**Petición del responsable:**
- sobre los enlaces, una mano que señala, como el cursor de Windows o Linux, con el tulipán a un lado, para distinguir mejor el estado;
- colores adaptados al tema, pero lo bastante llamativos como para no perder el cursor de vista.

**Cambios en `cursor-svg.ts` y `cursor.ts`:**
- **Enlace (`pointer`):**
  - mano con el índice extendido, tres dedos doblados con sus pliegues y el pulgar a la izquierda;
  - el punto activo pasa de 4,3 a la punta del dedo (9,2);
  - el tulipán de la marca va en una insignia redonda abajo a la derecha.
- **Halo en todos los estados:** cada forma lleva un halo claro de 5 px por fuera del borde de tinta, así que se lee sobre fondos claros, oscuros e ilustrados.
- **Paleta por tema** (`themePalette`):

  | Tema | Relleno | Detalles y tulipán |
  | --- | --- | --- |
  | Claro | Miel (`--yellow`) | Color de marca (naranja) |
  | Oscuro | Lila (`--pink`) | Amarillo (`--yellow`) |

  - En los dos temas: borde de tinta oscuro y halo claro (papel en el claro, texto claro en el oscuro).
  - Las temporadas cambian los tokens, y el cursor los sigue.
- **`CursorPalette`** gana `halo`. `safePalette` sigue dejando pasar solo colores simples.
- **Revisión visual:** hoja con los seis estados de los dos temas, a 32 px y ampliados, sobre papel, tinta, verde de ilustración y blanco.

**Pruebas (`cursor.dom.test.ts`):**
- la mano y la insignia en el estado enlace, con el punto activo en 9,2;
- el halo por fuera del borde;
- la paleta de cada tema leída de los tokens;
- valores inseguros, incluido el halo, que caen en la paleta por defecto.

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
