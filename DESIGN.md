---
name: LearnV
description: Diario de viaje ilustrado hacia la beca GKS-U, con práctica diaria de inglés y coreano.
colors:
  paper-cream: "#fffaf1"
  journal-page: "#fffdf8"
  journal-ink: "#33241f"
  journal-muted: "#695347"
  honey-sticker: "#ffd35e"
  honey-soft: "#ffe0a3"
  terracotta-stamp: "#a6411e"
  terracotta-deep: "#8d321c"
  terracotta-ink: "#9a431c"
  coral-tulip: "#df3343"
  peach-petal: "#ffc4b0"
  marigold-tulip: "#e98631"
  leaf-green: "#66834d"
  plum-night: "#140b19"
  ink-plum-card: "#27152f"
  night-text: "#fff8f2"
  night-muted: "#dfcde3"
  orchid-tulip: "#bd75cf"
  orchid-action: "#9b4caf"
  orchid-action-deep: "#743389"
  lantern-gold: "#f4cc62"
  peony-pink: "#e6539c"
  night-leaf: "#89aa73"
typography:
  display:
    fontFamily: "Manrope Variable, Noto Sans KR Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 5.5vw, 3.8rem)"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "-0.05em"
  headline:
    fontFamily: "Manrope Variable, Noto Sans KR Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.55rem, 7vw, 2.2rem)"
    fontWeight: 950
    lineHeight: 1
    letterSpacing: "-0.055em"
  title:
    fontFamily: "Manrope Variable, Noto Sans KR Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 800
    lineHeight: 1.03
    letterSpacing: "-0.045em"
  body:
    fontFamily: "Manrope Variable, Noto Sans KR Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.55
  body-strong:
    fontFamily: "Manrope Variable, Noto Sans KR Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 700
    lineHeight: 1.55
  label:
    fontFamily: "Manrope Variable, Noto Sans KR Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 900
    letterSpacing: "0.12em"
rounded:
  sm: "10px"
  md: "16px"
  card: "21px"
  lg: "24px"
  xl: "28px"
  pill: "999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "6": "24px"
components:
  button-primary:
    backgroundColor: "{colors.terracotta-stamp}"
    textColor: "{colors.journal-page}"
    rounded: "{rounded.md}"
    padding: "12px 17px"
    height: "48px"
  button-primary-night:
    backgroundColor: "{colors.orchid-action}"
    textColor: "{colors.night-text}"
    rounded: "{rounded.md}"
    padding: "12px 17px"
    height: "48px"
  button-secondary:
    backgroundColor: "{colors.journal-page}"
    textColor: "{colors.journal-ink}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "44px"
  sticker:
    backgroundColor: "{colors.honey-sticker}"
    textColor: "{colors.journal-ink}"
    rounded: "{rounded.pill}"
    padding: "5px 12px"
    height: "30px"
  card:
    backgroundColor: "{colors.journal-page}"
    textColor: "{colors.journal-ink}"
    rounded: "{rounded.lg}"
    padding: "clamp(16px, 4vw, 28px)"
  task-card:
    backgroundColor: "{colors.journal-page}"
    textColor: "{colors.journal-ink}"
    rounded: "{rounded.card}"
    padding: "6px"
    height: "76px"
  count-pill:
    backgroundColor: "{colors.journal-ink}"
    textColor: "{colors.journal-page}"
    rounded: "{rounded.pill}"
    padding: "5px 10px"
    height: "32px"
  input:
    backgroundColor: "{colors.journal-page}"
    textColor: "{colors.journal-ink}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "44px"
---

# Design System: LearnV

## Overview

**Creative North Star: "The Tulip Travel Journal"**

LearnV es el diario de viaje que el estudiante lleva de camino a Corea. Cada pantalla es una página de su propia historia:
- folios de capítulo y tomos que se desbloquean;
- escenas planas ilustradas con contorno de tinta sobre papel punteado;
- pegatinas ligeramente torcidas y sellos de color.

La paleta sale del tulipán del logo. De día es un cuaderno crema con miel, terracota y coral. De noche es papel ciruela con orquídea, oro de farol y peonía. Las dos versiones son el mismo diario, no dos marcas.

La densidad es de app de práctica diaria. Hay una tarea principal por pantalla, con jerarquía clara y bloques táctiles generosos. El carácter va en los detalles: tinta, sombras desplazadas, pegatinas y destellos ✦. La interfaz no compite con el contenido de estudio: en las sesiones de práctica la decoración se retira y la página vuelve a la tarea.

La Fase 9 pule este sistema y no lo sustituye. Los colores, Manrope, el concepto de diario y libro ilustrado y la marca del tulipán son invariantes.

**Key Characteristics:**
- Papel crema (día) o ciruela (noche) con una trama de puntos de 7 px.
- Bordes de tinta de 1,5–2 px y sombras desplazadas duras en lugar de sombras difusas.
- Escenas SVG planas, originales y con contorno de tinta. Sin bitmaps, sin fotos, sin filtros.
- Titulares Manrope muy pesados (900–950) con tracking negativo y etiquetas en versalitas espaciadas.
- Pegatinas, folios de capítulo y tomos numerados como gramática del diario.
- Un cuento coreano encuadernado: desde 900 px el marco de la app es un libro cosido a mano (2026-12-17, ver Storybook Binding).

## Colors

Paleta de tulipán en dos luces. Los colores de acento son pocos y siempre de la familia del tulipán.

### Primary
- **Terracotta Stamp** (#a6411e → #8d321c en degradado): acciones principales de día (botón primario, abrir tarea, siguiente paso). Va con texto Journal Page.
- **Orchid Action** (#9b4caf → #743389): la misma acción de noche, con texto Night Text.

### Secondary
- **Honey Sticker** (#ffd35e) y **Honey Soft** (#ffe0a3): pegatinas, resaltes, números de tarea y fichas de acento. Sobre miel el texto es siempre Journal Ink.
- **Lantern Gold** (#f4cc62): el mismo papel de noche.

### Tertiary
- **Coral Tulip** (#df3343) / **Peony Pink** (#e6539c): avisos, errores, urgencia y algún destello decorativo.
- **Marigold Tulip** (#e98631) / **Orchid Tulip** (#bd75cf): color de marca en emblemas, enlaces de énfasis y el foco del tema (`--purple`).
- **Peach Petal** (#ffc4b0): pegatina suave de día.
- **Leaf Green** (#66834d) / **Night Leaf** (#89aa73): éxito, hecho y superado.

### Neutral
- **Paper Cream** (#fffaf1) / **Plum Night** (#140b19): fondo de página.
- **Journal Page** (#fffdf8) / **Ink-Plum Card** (#27152f): superficies de tarjeta y panel.
- **Journal Ink** (#33241f) / **Night Text** (#fff8f2): texto y bordes fuertes. De noche el borde fuerte es Night Text al 42 %.
- **Journal Muted** (#695347) / **Night Muted** (#dfcde3): texto secundario, eyebrows y metadatos.

### Named Rules
**The Tulip Family Rule.** Todo color nuevo sale de la paleta de su tema; un componente nuevo no introduce tonos propios. Los nombres heredados son engañosos (`--blue` es miel de día y lila de noche; `--cobalt` es terracota de día). Se usan los alias semánticos de `tokens.css` (`--color-*`, `--fg`, `--edge`).

**The Ink-On-Honey Rule.** Sobre miel, oro, melocotón, lila, verde y cualquier ficha de cristal claro, el texto y los iconos son siempre Journal Ink, también de noche. `--ink` no cambia entre temas precisamente para eso. Una regla que pinta un relleno de acento declara también `color: var(--ink)`; si no, de noche hereda Night Text y el contraste cae a 1,5–2:1 (Phase 9.7).

**The Readable Accent Rule.** Un acento usado como texto se elige por tema, no a mano (Phase 9.7):
- `--accent-text`: terracota profunda de día, orquídea de noche.
- `--test-accent-text`: el acento de la ruta de prueba, mezclado al 75 % con `--fg`.
- `--green-fill`: verde que lleva tinta; de día es una tinta más clara del verde, con 5,8:1.
- `--green-strong`: verde bajo checks blancos; de noche es más profundo.

axe comprueba `color-contrast` en las 15 rutas y en los dos temas. Donde axe no puede muestrear (degradados, cristal), se mide por píxeles antes de aceptar un cambio.

## Typography

**Display Font:** Manrope Variable (con Noto Sans KR Variable para hangul, después ui-sans-serif y system-ui)
**Body Font:** Manrope Variable (la misma pila)

**Character:** una sola familia geométrica y amable que grita en los titulares (900–950, tracking negativo, interlineado cerrado) y habla claro en el cuerpo. El coreano usa Noto Sans KR con el mismo peso visual.

### Hierarchy
- **Display** (900, clamp(2,25rem, 5,5vw, 3,8rem), 1): títulos de página y portada de Home. `text-wrap: balance`.
- **Headline** (950, clamp(1,55rem, 7vw, 2,2rem), 1, −0,055em): cabeceras de sección.
- **Title** (800, ~1,375rem, 1,03, −0,045em): títulos de tarjeta y panel.
- **Body** (500–700, 1rem; 0,95rem en textos de apoyo, 1,55): lectura con una medida máxima de unos 36rem en entradillas y 65–75 caracteres en guías.
- **Label** (900, 0,75rem, 0,12em, mayúsculas): eyebrows, folios y pegatinas (las pegatinas usan 950 y 0,04em).

### Named Rules
**The 12px Floor Rule.** Ningún texto baja de 0,75rem (12 px), tampoco dentro de `clamp()` ni del shorthand `font:`. Lo vigila `typography-floor.test.ts`.

**The Right Lang Rule.** El texto en inglés o coreano lleva su `lang`, para que voz, fuente y separación de palabras sean correctas.

**The Desktop Root Rule.** Entre 900 y 1599 px la raíz mide `clamp(16px, 1.1vw, 17px)` y desde 1600 px se queda en 17 px: el escritorio lee un poco más grande que el móvil, pero el ancho extra va al contenido (página hasta 1320 px), no a agrandarlo todo. Densidad compacta desde 2026-12: la pantalla muestra más sin perder legibilidad. El chrome (navegación, marca, selector de idioma) usa `px` a propósito para no crecer. Nunca conviertas esos `px` en `rem` ni en tokens `--text-*`.

## Layout

- **Mobile-first, con app shell centrado** (máximo 1280 px hoy), navegación inferior flotante en móvil y chrome superior desde 900 px.
- **Ritmo de espaciado** en múltiplos de 4 (4, 8, 12, 16, 24) para el texto y los controles. Los recuadros recortados necesitan más, porque su halo y su sombra se dibujan fuera de la caja (ver The Cut-out Spacing Rule): las secciones de una página se separan con `--section-gap` (`--cutout-gap`, 30–36 px), las tarjetas de una lista con `--cutout-gap-sm` (20 px) y los paneles con tarjetas dentro respiran con `--cutout-inset` (18–24 px).
- **Una columna en móvil, sin cajas vacías.** Las rejillas de tarjetas pasan a 2–3 columnas cuando caben; en escritorio, las páginas largas reparten sus paneles en dos columnas (Inicio, Perfil, ciclo de Beca). Lo bloqueado o pendiente se muestra en una línea (candado y texto) o en un desplegable, nunca como un hueco del tamaño de una ilustración. En móvil, las colecciones largas de tarjetas iguales (recursos) son una fila deslizable.
- **Herramientas flotantes** (tablero, biblioteca, chat) en una pila a la derecha.
- **Safe areas** con `max(14px, env(safe-area-inset-*))` en todo lo que es fijo.
- **Fase 9:** los breakpoints se reducen a un conjunto canónico mobile-first, las piezas que viven en columnas variables usan container queries, y las pantallas grandes aprovechan el ancho sin estirar la medida de lectura.

## Elevation & Depth

La profundidad viene de la tinta, no de la luz.
- Todo recuadro que contiene información está recortado del diario como el puntero (historia 64): borde de tinta, halo claro por fuera, un filo fino alrededor del halo y la sombra de tinta desplazada detrás. No quedan contenedores planos (2026-12-14, a petición del responsable).
- Al elevarse, la sombra desplazada crece (copia sólida, sin desenfoque).
- El cristal esmerilado existe, pero solo en el chrome flotante pequeño: navegación inferior, disparadores flotantes y diálogos. Nunca en tarjetas ni en superficies grandes que se desplazan.

### Shadow Vocabulary
- **Cut-out** (`var(--cutout)` en paneles, `var(--cutout-sm)` en tarjetas, filas y opciones dentro de ellos; `--cutout-lift` y `--cutout-sm-lift` al pasar el ratón): borde `--cutout-edge` (la tinta en los dos temas), halo `--cutout-halo` (5 px en paneles y 3 px en tarjetas; papel de día, Night Text al 86 % de noche), filo `--cutout-rim` y sombra `--cutout-drop` desplazada 7×8 px (4×5 px en tarjetas). Los tokens viven en `tokens.css` y los valores de noche en el bloque del tema oscuro de `app.css`; ninguna regla de tema repinta el borde ni la sombra de un contenedor.
- **Trazo de acento**: la línea corta que el puntero lleva junto a su borde izquierdo (3 px, a 6 px del borde y 22 px de la parte de arriba, hasta 56 px de alto), en `--cutout-accent` (marca de día, oro de noche). Solo en paneles, nunca en las tarjetas que contienen (`styles/cutout.css` y `ui-panel`). Los paneles que ya llevan un borde izquierdo de color (portada, espacios de idioma) no lo repiten.
- **Ink pop** (`box-shadow: 7px 8px 0 #0c0610` de noche, `4px 5px 0 rgba(88, 48, 27, 0.18)` de día): botones y piezas destacadas que no son contenedores.
- **Story edge** (`box-shadow: 4px 5px 0 color-mix(in srgb, var(--story-ink) 32%, transparent)`): escenas e ilustraciones del libro.
- **Cantos de página** (solo el marco de la app, desde 900 px): dos hojas asoman por el canto y el pie, desplazadas 3 y 6,5 px, con el halo y el filo del recorte, y detrás la sombra de tinta a 11×12 px (`storybook.css`).
- **Hover lift** (`translateY(-2px)` con la variante `-lift` del recorte en contenedores, o `box-shadow: 3px 4px 0 var(--ink)` en enlaces de acción): solo con `hover: hover`.
- **Sticker** (`box-shadow: 2px 2px 0 var(--ink)`): pegatinas y fichas pequeñas.
- **Floating glass** (`backdrop-filter: blur(24px) saturate(1.35)`; noche 16px, día 12px): solo en el chrome flotante.

### Named Rules
**The Ink Shadows Lead Rule.** La profundidad se dibuja con sombras desplazadas y bordes de tinta. El desenfoque queda reservado a piezas pequeñas y fijas; si una superficie se desplaza o es grande, lleva un relleno sólido o translúcido sin blur.

**The Cut-out Rule.** Un recuadro con información (panel, tarjeta, fila de tarea, ficha, opción de respuesta) es un recorte: `ui-panel` o `ui-tile` en componentes de utilidades, `var(--cutout)` o `var(--cutout-sm)` en las hojas heredadas. Los controles (botones, chips, campos), las pegatinas y las burbujas de diálogo no se recortan. El borde discontinuo conserva su significado (bloqueado, vacío, superficie de ejercicio) y se recorta igual. Los estados se marcan con el relleno, el discontinuo o un anillo de foco, no quitando el recorte.

**The Cut-out Spacing Rule.** El recorte ocupa sitio fuera del borde: un panel 6,5 px arriba y a la izquierda y 13,5–14,5 px a la derecha y abajo; una tarjeta interna, 4 px y 8–9 px. Dos recuadros nunca juntan sus sombras ni la tapan sobre texto: entre paneles va `--cutout-gap`; entre tarjetas, `--cutout-gap-sm`; dentro de un panel, `--cutout-inset` alrededor de las tarjetas (o 24 px si lo que va dentro es otro panel). Una lista deslizable deja en su relleno el recorte entero, porque el desplazamiento lo cortaría. Estos tokens viven en `styles/tokens.css`; en componentes de utilidades se usan como `gap-(--cutout-gap-sm)`, `my-(--cutout-gap)` y `p-(--cutout-inset)`.

**The Press Rule.** Todo lo pulsable se hunde al tocarlo (`scale(0.97)`) y se eleva al pasar el ratón solo en dispositivos con `hover`.

## Shapes

Formas grandes, redondas y algo artesanas:
- Tarjetas con radio de 21–24 px (hasta 28 px en portadas) y botones de 16 px.
- Píldoras completas para chips, contadores y botones secundarios.
- Las pegatinas tienen un radio irregular (`999px 700px 999px 800px`) y giran −1,5°, como pegadas a mano.
- Los paneles del libro alternan esquinas (`3px 22px 3px 3px`), como páginas.
- Los bordes son de tinta de 1–2 px. En los contenedores la tinta se mantiene de noche y la separa del fondo el halo claro del recorte; en los controles, el borde fuerte de noche es Night Text translúcido.

## Components

### Buttons
- **Shape:** píldora o rectángulo suave (16 px) con altura mínima de 48 px en la acción principal y de 44 px en las secundarias.
- **Primary:** degradado Terracotta Stamp de día y Orchid Action de noche, con texto claro de 900 a 0,85rem. Una flecha o icono de acompañamiento lleva el acento miel (`#ffe2a1` de día).
- **Hover / Focus:** se eleva 2 px con un brillo leve (solo con `hover: hover`); al pulsar, `scale(0.97)`. Foco visible con `outline: 3px solid var(--cobalt)` y 3 px de separación.
- **Secondary:** píldora con fondo de página, borde de tinta de 2 px y texto de tinta.

### Chips
- **Style:** píldora con borde de tinta. La seleccionada se rellena de miel o de marca; la no seleccionada, con fondo de página.
- **State:** `aria-pressed` y `aria-checked` reflejan la selección; el texto nunca baja de 12 px.

### Cards / Containers
- **Corner Style:** 21–24 px.
- **Background:** Journal Page o Ink-Plum Card.
- **Shadow Strategy:** recortada (Cut-out) en reposo: `--cutout` en paneles y `--cutout-sm` en lo que va dentro; las interactivas suben a la variante `-lift` (ver Elevation).
- **Border:** tinta de 1,5–2 px (`--cutout-edge`), continua o discontinua según el significado.
- **Accent:** trazo corto junto al borde izquierdo, solo en paneles.
- **Internal Padding:** `--cutout-inset` (18–24 px) en paneles con tarjetas dentro, hasta `clamp(16px, 4vw, 28px)` en portadas, y 6–12 px en filas de tarea.
- **Spacing:** `--cutout-gap` entre paneles y `--cutout-gap-sm` entre tarjetas (ver The Cut-out Spacing Rule).
- **Hover en calma durante el scroll** (2026-12-29): con el ratón quieto sobre la página, cada tarjeta que pasaba bajo el puntero al desplazarse se elevaba y volvía a bajar. Cada elevación sube la tarjeta a su propia capa y la devuelve, y obligaba a pintar otra vez: en la página de idioma, un scroll costaba unas 5 veces el raster de 0.1AV. Mientras la página se desplaza, la raíz lleva `data-scrolling` (`shared/ui/scroll-calm.ts`, solo con puntero fino) y las elevaciones de hover se escriben bajo `:where(:root:not([data-scrolling]))`, que no cambia su especificidad. Al parar (140 ms), la tarjeta bajo el puntero se eleva como siempre. Los clics y el foco no cambian. El sujeto de esas reglas nunca es `*`: un selector universal recalcularía el estilo de toda la página cada vez que cambia la marca (`hover-calm.test.ts`, `scroll-calm.dom.test.ts`).

### Inputs / Fields
- **Style:** borde de tinta de 2 px, radio de 12–16 px, fondo de página, altura de 44 px o más.
- **Focus:** contorno de 3 px en el color de foco del tema.
- **Error / Disabled:** mensaje en `role="alert"` bajo el campo; los deshabilitados al 50–60 % de opacidad con cursor `not-allowed`.

### Navigation
- **Móvil:** barra inferior flotante (radio de 26 px, cristal, iconos con etiqueta y elemento activo relleno), por encima de la safe area.
- **Escritorio** (desde 900 px): chrome superior con la marca del tulipán, enlaces con etiqueta y selector de idioma y tema.
- **Pase de página (2026-12-31, a petición del responsable):** al abrir otro apartado desde la barra suena un roce de papel suave, para que el oído sepa que cambió el capítulo.
  - Se sintetiza con Web Audio, sin archivo (`src/shared/effects/ui-sounds.ts`): grano de papel por una banda que sube al levantar la hoja y un soplo grave al caer.
  - Dura 0,26 s audibles y queda unos 5 dB por debajo del acorde de las celebraciones (unos −37 dBFS RMS).
  - Suena solo con un clic normal en un apartado distinto del actual. No suena en el apartado activo ni en sus subpáginas (las pruebas cuentan como Estudiar), ni con clics modificados, ni en otros enlaces.
- **Sonidos de la cabecera (2027-01-01, a petición del responsable):** cada control suena según lo que hace.
  - **Idioma (ES, EN, 한):** el sello se desliza y estampa el idioma elegido. Es un roce breve de papel y un toque de madera afinado por idioma: ES en do, EN en mi y 한 en sol, que juntos forman un acorde de do mayor. Pulsar el idioma actual no suena.
  - **Tema:** el clic de una lámpara de cadena y un deslizamiento que baja una octava al anochecer y sube una al amanecer. Al pasar a oscuro se oye además la estrellita del icono de la luna.
  - **Guía (?):** dos campanitas en quinta ascendente (sol y re), como la entonación de una pregunta. Suenan solo al abrir la guía.
  - Los tonos quedan entre −39 y −42 dBFS RMS, por debajo del pase de página, porque un tono se oye más que el ruido a igual RMS.
- **Reglas comunes de estos sonidos:**
  - Van en un chunk diferido fuera del arranque (`ui-sounds.ts`, que carga `ui-sound-cue.ts`). Se precarga al pasar el puntero, enfocar o pulsar el control, y el sonido sale en el mismo clic, porque Safari solo desbloquea el audio dentro del gesto.
  - No tienen interruptor, porque la web no muestra ajustes de efectos (2026-12-04).
  - El contexto de audio se suspende 0,7 s después de cada sonido, y cualquier fallo de audio queda en silencio.
- **Folio de capítulo** («01 · Capítulo · Inicio») bajo el chrome en todas las páginas, salvo las sesiones de práctica. El número es un sello rojo, al final de la línea se posa la urraca y el mismo número cierra la página al pie (ver Storybook Binding).

### Sticker (signature)
Pegatina de etiqueta en mayúsculas sobre miel, melocotón, lila o verde, con borde de tinta de 1,5 px, sombra de 2 px, radio irregular y giro de −1,5°. Marca secciones, estados y premios.

**Pegatinas culturales (insignias de Perfil):** cada una es un disco ilustrado troquelado como las tarjetas y el puntero:
- borde de tinta de 2,5 px y el recorte de panel (`--cutout`): halo, filo y sombra desplazada, que siguen el tema;
- el SVG (`public/illustrations/stickers/`) lleva solo el disco de borde a borde, sin aro de medalla ni brillo; el marco lo dibuja la página, así que se ve nítido a cualquier tamaño;
- 76–92 px, con un giro alterno de −3° y 2°, como pegadas a mano;
- sin caja alrededor: van sueltas sobre el panel, con el nombre y la fecha debajo.

### Story Volume (signature)
Tarjeta de tomo con una escena ilustrada arriba (8:5), el número de tomo y el título. Los tomos bloqueados aparecen con borde discontinuo, candado y la pista para abrirlos.

### Storybook Binding (signature)
La app se lee como un cuento coreano encuadernado (2026-12-17, a petición del responsable). Son cinco detalles, sin imágenes de fondo ni scripts:
- **Encuadernación 오침안정법** (desde 900 px): el hilo baja por el lomo izquierdo del marco, a 14 px del borde, y en cada puntada (cada 150 px) rodea el canto y asoma 4,5 px por fuera. El agujero es de tinta en los dos temas. Solo gradientes, en `.app-shell--storybook::before`, por debajo del chrome fijo.
- **Sello 인장**: el número de capítulo del folio es un sello rojo con una línea tallada por dentro y un giro de −4°, como estampado a mano.
- **Urraca 까치**: en los cuentos coreanos trae buenas noticias. Se posa al final de la línea del capítulo, en todas las páginas con folio (`public/illustrations/storybook/magpie.svg`: SVG plano de tinta con halo de papel, que se ve en los dos temas). Es decorativa (`alt=""`, `aria-hidden`, prioridad baja). En pantallas de menos de 360 px es más pequeña, para que el capítulo más largo quepa en una línea.
- **Número de página** (2026-12-18): cada página termina con su número centrado entre dos rayas cortas («— 05 —»), como un libro impreso. Repite el número del folio (el mismo capítulo en dos cifras), en gris tenue de 12 px. `App` lo pasa en `--story-page` y lo pinta `.page::after`, así que no hay número donde no hay folio ni en las sesiones de práctica. Es decorativo para lectores de pantalla y no se imprime. En Perfil, con dos columnas, cierra la página por debajo de ambas.
- **Cinta de fiesta 띠** (2026-12-22): en las fechas coreanas del calendario cultural, si el tema de temporada está activo (Perfil, Efectos), una cinta de seda sigue al capítulo en la línea del folio, con la cola cortada en golondrina y un giro de 1,5°, como el sello. Lleva el nombre coreano de la fiesta (`lang="ko"`) y, desde 720 px, su nombre en el idioma de la interfaz («동지 · Solsticio de invierno»); en coreano, solo una vez. Cada fiesta tiene su seda y sus orillas (`season.css`: `--season-silk`, `--season-edge`): saekdong en Seollal y el Día de los Niños, colores del taegeukgi el 1 de marzo, rojo de sopa de judías en Dongji. El texto es la tinta clara del sello, con contraste ≥ 4,5:1 en los dos temas (`season.test.ts`). Se lee como texto, no se mueve, no se imprime y por debajo de 360 px se oculta, porque no cabe antes de la urraca; ese día Inicio sigue mostrando la fiesta. Sustituye a la franja de colores fija en el borde superior, que parecía un fallo de pantalla.

Colores: `--book-thread` y `--book-seal` (`tokens.css`). De día, los dos son terracota (`--brand-deep`). De noche, el hilo es oro de farol y el sello orquídea profunda (bloque oscuro de `app.css`). El texto del sello es claro en los dos temas (≥ 6,9:1). En colores forzados desaparecen la costura y la urraca. Nada de esto se anima.

### Header Icons (2026-12-22)
Los iconos del menú (también en la barra inferior del móvil), el del botón de tema (luna y sol) y el del botón de ayuda («?») se dibujan con el estilo del puntero del diario (historia 64). Usan `AppIcon` con `duo`: la misma rejilla de 24 y el trazo de 1,9, con puntas y uniones redondeadas, y capas que colorea `duo-icons.css`.
- **En reposo**, tinta lisa con `currentColor`, como el resto del sistema, pero con más detalle: chimenea y puerta, dardo en la diana, renglones en el libro, pinza y check, luna con estrella.
- **Al pasar el ratón, con el foco del teclado y en la sección activa** se rellenan de abajo arriba, como el puntero: relleno vivo (`--icon-fill`: miel de día, lila de noche), borde de tinta oscura (`--ink`), detalles de acento (`--icon-accent`: color de marca de día, oro de noche) y un halo claro (`--icon-halo`, la tinta del sello). Perfil muestra entonces una insignia con el tulipán de la marca, como la mano del puntero.
- **Una vez cada vez**, sus partes se mueven: sale humo y se abre la puerta (Inicio), un dardo da en la diana (Beca), pasa una página (Estudiar), se dibuja el check (Documentos), la cabeza saluda y aparece la insignia (Perfil), la luna se mece y la estrella brilla, los rayos del sol giran y el «?» se inclina. Son animaciones finitas de `transform`, `opacity` y `clip-path` (máximo 1.100 ms), solo bajo `RICH_MOTION_QUERY`; las de hover, además, solo con `(hover: hover)`.
- Con colores forzados se quedan en tinta lisa. No añaden colores literales: todo sale de los tokens (`tokens.css` y bloque oscuro de `app.css`). Lo vigila `duo-icons.test.tsx`.
- **Selector de idioma** (2026-12-23): una sola pegatina para el grupo, con el mismo relleno, borde de tinta, halo y sombra desplazada de tinta. Se desliza con un ligero rebote hasta el idioma elegido (`--lang-index`, que pone `LanguageSwitcher`; las tres columnas miden igual). Al llegar, la letra da un salto y aparece una estrella de acento en la esquina, que se queda. El salto y la estrella solo se animan bajo `RICH_MOTION_QUERY`; con movimiento reducido la pegatina cambia de sitio sin desplazarse (`language-switcher.test.tsx`).
- **Cambio de tema** (2026-12-24): el tema nuevo se extiende desde el botón de tema como un círculo que crece hasta la esquina más lejana, como tinta sobre papel. Dura 600 ms, con salida suave, y tiene un borde nítido, sin fundido. Usa una view transition del documento: `shared/ui/theme-reveal.ts` pone el centro y el radio (`--theme-x`, `--theme-y`, `--theme-r`) y `app.css` anima `clip-path` sobre `::view-transition-new(root)`, solo bajo `RICH_MOTION_QUERY`. Mientras cambian los colores, `.theme-switching` apaga todas las transiciones para que ningún fondo se quede atrás. Sin view transitions, con movimiento reducido, pantallas lentas o colores forzados, el tema cambia de golpe y limpio (`theme-reveal.dom.test.ts`).
- **Contenedores de la cabecera con el correo del fondo** (2026-12-29): el menú, el grupo de idiomas y los botones de tema y ayuda llevan dos detalles del fondo «Correo de la ruta». Por dentro del borde, un marco punteado como el dentado de un sello (`::before`). Dentro del marco, abajo, una franja fina de rayas rojas y moradas como el borde de un sobre de correo aéreo (`::after`). Salen de los tokens del fondo (`--backdrop-ink`, `--backdrop-spain`, `--backdrop-english`), así que siguen el tema sin reglas propias. Van detrás del contenido y no reciben el puntero: no tapan etiquetas, iconos ni la pegatina del idioma. Se ocultan con colores forzados (`header-mail.css`, `header-mail.test.ts`).
- **Apertura de las herramientas flotantes** (2026-12-28): el tablero, la biblioteca y la entrevista salen de su propio botón, como una carta sacada del montón. El diálogo crece desde el centro del botón (de 0,12 a su tamaño, 480 ms con salida suave), el fondo aparece con un fundido y las partes del diálogo se funden mientras crece. `shared/ui/launch-origin.ts` pone el origen en `--launch-origin` y `tool-open.css` anima solo `transform` y `opacity`, siempre bajo `RICH_MOTION_QUERY` y sin quedarse con el último fotograma. Si el botón está oculto (herramientas plegadas en el móvil, o abiertas desde otra pantalla), crece desde la esquina inferior derecha. Sin movimiento rico, el diálogo aparece de golpe (`tool-open.test.ts`, `launch-origin.dom.test.ts`).

### Page Backdrop (2026-12-25)
Los márgenes que deja el libro en escritorio cuentan el viaje, «Correo de la ruta» (`RouteBackdrop.tsx`, `route-backdrop.css`). El color de la página no cambia: los detalles van encima, en tinta tenue y rellenos suaves de la paleta.
- **Salida, a la izquierda:** el borde de un sobre de correo aéreo, un sello 한 con su matasellos, una ruta punteada que sale de un pin en España con un avión de papel y se mete por detrás del libro, y un sello N rojo (hasta el 2026-12-28 era una Ñ en miel).
- **Llegada, a la derecha:** un 노리개 colgando (cordón, nudo 매듭, cuenta de jade y borla), la ruta que sale de detrás del libro y llega a un pin en Corea, un sello Aa con su matasellos y otro borde de correo aéreo.
- **Geometría plana**, sin texto ni imágenes: las letras están trazadas, los dientes de los sellos los corta una máscara y todo usa el trazo de la tinta. Se queda fijo al hacer scroll.
- **Colores solo de tokens:** las líneas en `--backdrop-ink` y los rellenos con un `--backdrop-tint` de cada color. De día, en la paleta cálida, son 한 melocotón, N roja, Aa morada y franjas rojas y marrones. De noche la tinta pasa a la del sello, el tinte baja, el amarillo y el verde se aclaran (`--backdrop-lift`) y Aa sigue morada (`--backdrop-english`: el morado de la marca de día, porque la paleta de día convierte `--purple` en coral, y el `--purple` de noche; 1,6 veces el tinte, `--backdrop-purple-lift`, para que se lea morada y no lila; hasta el 2026-12-28 era salvia de día). La N es roja en los dos temas (`--backdrop-spain`: el rojo de la paleta de día y un rojo farol de noche, donde `--hot-pink` se vuelve rosa), con 2,2 veces el tinte (`--backdrop-red-lift`) para que se lea roja y no rosa. No añade reglas por tema.
- **Dónde se ve:** solo desde 900 px, en una capa fija detrás del libro (el `body` aísla su apilamiento). Cada margen es un contenedor del ancho que deja el libro, así que las piezas se encogen un poco en pantallas estrechas y lo que sobra se esconde bajo el libro. No aparece al imprimir ni con colores forzados, y es invisible para los lectores de pantalla.
- **Carga:** llega con los extras diferidos (`IdleEnhancements`), después de la primera pintura, y no pesa en el arranque. Solo se monta cuando hay márgenes (`useBackdropRoom`, desde 900 px, 2026-12-29): en el móvil ya no se construyen sus ~240 nodos ocultos. El dentado de cada sello es un único trazado de agujeros, no un círculo por agujero. Lo vigila `route-backdrop.test.tsx`.

### Illustration Grammar (2026-12-26)
Todas las ilustraciones usan el mismo lenguaje de dibujo, en todas las carpetas de `public/illustrations` y en los componentes que dibujan arte en línea. Lo vigila `illustration-grammar.test.ts`, junto con el test de paleta y el de cada carpeta.
- **Contorno:**
  - las siluetas llevan un borde de tinta oscura (menos del 35 % de luminosidad) de 2–3 px a su tamaño nativo: 2,5 en los sets y en `reader`, 3 en las escenas grandes de 640 y 2 en las pequeñas de 320;
  - solo la urraca, que mide 72 × 42, baja a 1,6;
  - el detalle interior va más fino, de 1,2 a 2;
  - las líneas secundarias (reflejos, costuras, renglones) van más finas todavía y a menor opacidad.
- **Trazo:** puntas y uniones redondeadas (`stroke-linejoin="round"` en cada archivo) y coordenadas con dos decimales como mucho.
- **Luz desde arriba a la izquierda:**
  - la sombra propia cae abajo a la derecha, con la tinta de la escena al 10–20 %;
  - bajo cada objeto apoyado hay una sombra de contacto: una elipse plana de tinta al 12–15 %;
  - el brillo va arriba a la izquierda, en blanco o en el color más claro de la escena;
  - sin filtros ni desenfoques.
- **Motivos culturales neutros:**
  - Corea: hanok y tejas, 노리개 y 매듭, farolillos de papel, hangul trazado, la urraca y los montes;
  - España: la Ñ, el azulejo geométrico, el abanico y el naranjo;
  - Inglaterra: ladrillo, ventana de guillotina, buzón, taza de té y autobús de dos pisos;
  - las letras se trazan como formas, nunca con `<text>`: «토픽» en el cartel de `topik-bridge`, «C1» en la bandera de `c1-summit`;
  - `seoul` es un callejón entre dos hanok de frente (2026-12-26): tejado de teja verde con las puntas levantadas, extremos de las vigas bajo el alero, ventanas de celosía, muretes de piedra y farolillos 청사초롱 en un cable. Conserva lo que nombran sus ejercicios de describir (`missions.ts`);
  - quedan fuera de la decoración los rayos del Sol Naciente, el 卍 y cualquier emblema militar o de odio, aunque esté estilizado.
- **Arte en línea en los dos temas:** en los componentes que dibujan SVG, cada silueta lleva la tinta fija de la escena y su propio relleno, como las escenas del libro. Solo las líneas sueltas (el suelo, un tallo, los destellos) usan `currentColor`, que la hoja del componente pone en `--fg`. Así nada desaparece sobre el papel oscuro. `InterviewScene` sigue esta regla desde el 2026-12-26, con un hanok en lugar de la casa genérica.
- **Peso:** cada carpeta tiene un tope en bytes, medido después de `pnpm art:optimize`. Un redibujo solo lo sube si el dibujo lo justifica, y el commit explica por qué.
- **Herramientas:**
  - `pnpm art:optimize` pasa SVGO (`svgo.config.mjs`) por las seis carpetas y solo guarda el resultado si pesa menos;
  - `pnpm art:sheet` dibuja todas las ilustraciones en una hoja PNG, sobre el papel de los dos temas;
  - con `--ref <rama>` pone cada ilustración junto a su versión en esa rama, con la diferencia en bytes y en píxeles;
  - con `--only <carpetas>` dibuja solo esas carpetas, separadas por comas (por ejemplo, `--only storybook,companion`).

**Protagonista (hoja de personaje).** Es la misma estudiante en todas las escenas, y la referencia es `storybook/reader.svg`. Desde el 2026-12-26, `journey.svg` la dibuja de cuerpo entero en la sala de salidas de un aeropuerto, con la misma paleta y el uniforme: se despide con la mano, con la maleta en la otra y el pasaporte en el bolsillo. Allí el pelo cae en dos mechones delante de los hombros, con el flequillo de lado levantado para no tapar las cejas.
- **Pelo:** liso y largo, por debajo de los hombros, ciruela casi negro (en `reader`, el degradado de `#49344e` a `#241d32`; en `journey`, `#392b42`). Es una sola masa con un único contorno exterior, sin casquetes ni contornos interiores, porque a tamaño pequeño se leen como una peluca encima (2026-12-26). Lleva raya a un lado y el flequillo barrido hacia la izquierda, sin mechón en punta: la tinta va solo en su borde inferior. Tiene dos brillos curvos en la coronilla.
- **Cara:** redonda, con piel melocotón (`#f7d1b8`), sombra bajo el flequillo (`#efbba8`) y en el cuello (`#d6978e`), y rubor ovalado a los lados.
- **Ojos:** abiertos y almendrados, con iris violeta, pupila de tinta (`#241c30`) y un brillo blanco. Cejas rectas, nariz en «L» y una sonrisa pequeña. Solo cierra los ojos si la escena lo pide.
- **Uniforme:** chaqueta ciruela (`#8d668e`), cuello de camisa lila (`#e9d1df`) y corbata ciruela oscura (`#534357`).
- **Proporción:** de pie mide unas tres cabezas.

### Activity Kinds (practice items)
Cada ítem de práctica lleva su tipo (icono y nombre) como primer chip, teñido con el color de su destreza: lectura miel, gramática rosa, vocabulario verde, escritura naranja, escucha azul y pronunciación lila (`--kind-tint`, solo con variables del tema). Se trabaja sobre una superficie propia con borde discontinuo, separada del panel de ayuda; al resolverlo, el borde pasa a verde continuo y aparece un sello ✓. Cada tipo tiene su forma: la frase de «encuentra el error» como una línea de palabras, el hueco dentro de su frase, un hueco por bloque al ordenar, tarjetas numeradas para emparejar, ✓ y ✗ en las opciones (nunca solo color), dos fichas grandes en el par mínimo y burbujas en el diálogo. El temblor tras un fallo, el sello y el asentado de bloques solo se animan sin movimiento reducido (`src/styles/exercise-kinds.css`).
## Do's and Don'ts

### Do:
- **Do** usar los alias semánticos (`--color-*`, `--fg`, `--edge`) y las utilidades `text-fg` y `border-edge` para que ambos temas funcionen sin overrides.
- **Do** dibujar la profundidad con bordes de tinta y sombras desplazadas (Cut-out, Ink pop, Story edge, Hover lift).
- **Do** mantener las ilustraciones como SVG planos, originales y con contorno de tinta, con `viewBox`, sin texto, imágenes ni filtros, con un máximo de 12 KB por archivo. Las seis escenas de ruta suman menos de 60 KB y las tres de hito, menos de 16 KB. Los presupuestos se subieron el 2026-12-06 para el pase de calidad, el de las escenas de ruta otra vez el 2026-12-26 para la gramática de ilustración, y los dos ese mismo día para el redibujo completo con luz, profundidad y escenario. La gramática común (contorno, luz, motivos y protagonista) está en Illustration Grammar.
- **Do** dar profundidad a las ilustraciones sin colores nuevos: sombra plana con la tinta de la propia escena a baja opacidad (10–20 %), brillos en blanco o en el color más claro de la escena, sombras de contacto bajo los objetos y detalle secundario con trazos más finos (2026-12-06).
- **Do** usar un único sistema de iconos (`AppIcon`: rejilla de 24, trazo 1,9, sin overrides de trazo por componente) para la interfaz. El menú y los botones de tema y ayuda usan su dibujo a dos tintas (`duo`, ver Header Icons). Las flechas, checks y cruces dentro de texto usan `AppIcon` con `app-icon--glyph` (caja de 1,15 em y trazo 2,4, el peso de Manrope en negrita). Un ornamento tipográfico (✦, ◆, ⌁) solo va dentro de un elemento con `aria-hidden` (`icon-glyphs.test.ts`).
- **Do** sacar todo tulipán de `src/shared/ui/brand-tulip.ts`: `BrandMark`, el loader, `favicon.svg`, `DynamicFavicon` y los PNG de la PWA (`node scripts/brand-icons.mjs`).
- **Do** respetar el movimiento reducido con alternativas que conserven el cambio de estado: cada transición que mueve algo lleva justo detrás su gemela en `@media (prefers-reduced-motion: reduce)`, solo con color, opacidad y sombra (`reduced-motion.test.ts`).
- **Do** poner los `:hover` dentro de `@media (hover: hover)` (`hover-guard.test.ts`).
- **Do** poner el movimiento decorativo de una pantalla en su propia hoja, entera dentro de `RICH_MOTION_QUERY`, con animaciones finitas (como máximo 1.600 ms y tres repeticiones) solo de `transform`, `opacity` y `clip-path`. La opacidad solo se aplica a capas decorativas, el estado previo depende de un atributo que pone JavaScript y nunca se usa `will-change` (`learning-path-motion.css`, `learning-path-motion.test.ts`, 2026-12-09).
- **Do** construir botones, chips, paneles, tarjetas internas y campos con `ui-btn`, `ui-chip`, `ui-panel`, `ui-tile` y `ui-field` (`styles/tailwind-primitives.css`), con tamaño y color en cada uso. `ui-tile` pone solo el recorte; el radio, el relleno y el padding van en la llamada.
- **Do** dar 44 px a todo control con `pointer: coarse` (`touch.css` o `pointer-coarse:`) y 24 px con cualquier puntero a los enlaces que van solos en su línea; la matriz de dispositivos lo exige (`DEVICES` estricto por defecto).
- **Do** respetar la safe area en todo lo fijo: `max(relleno, env(safe-area-inset-*))` (patrón `--layer-pad` en las capas modales).
- **Do** dejar que pantallas pequeñas, en horizontal, de tablet y grandes ganen espacio sin cambiar de concepto (`small-screens.css`, `large-screens.css`); el chrome en px no escala.
- **Do** poner el CSS que solo usa una pantalla diferida en `styles/routes/<pantalla>.css`, importado el primero en su módulo; `app.css` es solo para lo que pinta el arranque.

### Don't:
- **Don't** introducir colores, fuentes ni familias de forma ajenas a la paleta de tulipán y a Manrope.
- **Don't** usar cristal esmerilado en tarjetas, paneles grandes o superficies que se desplazan.
- **Don't** bajar ningún texto de 12 px ni poner emoji dentro de etiquetas accesibles.
- **Don't** añadir fotos, bitmaps, texturas remotas o filtros SVG a las ilustraciones.
- **Don't** inventar testimonios, cifras o afirmaciones oficiales en ninguna pantalla.
