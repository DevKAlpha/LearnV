# QA · Pase de calidad de los SVG (2026-12-06)

## Petición del responsable

Mejorar de forma considerable la calidad de todos los SVG de la aplicación sin perder su identidad: diario ilustrado, paleta de tulipanes, ilustración plana con contorno de tinta.

## Método

Las escenas existentes no se redibujan: se les añaden capas de calidad sobre su propia geometría.

- **Sombra plana** con la tinta de cada escena, a baja opacidad (10–20 %): lados en sombra, aleros, interiores, pliegues.
- **Brillos** en blanco o en el color más claro de la escena: cristales, pelo, tazas, pétalos, bordes de luz.
- **Sombras de contacto** bajo objetos y personajes, para que apoyen en el suelo.
- **Detalle secundario** con trazos más finos: ventanas iluminadas, nubes, pájaros, vetas de madera, nervios de hojas, puntadas, pinzas, sellos.
- **Atmósfera:** halo del sol, facetas de montaña, reflejos en el agua.

No se añaden colores nuevos donde la paleta estaba al límite. Siguen sin usarse filtros, bitmaps ni texto. Este método queda como regla en `DESIGN.md`.

## Alcance

| Conjunto | Archivos | Qué cambia |
| --- | --- | --- |
| Escenas del diario (`public/illustrations/storybook`) | 11 | Sombras, brillos, contacto y detalle en todas. `reader` gana barra de cortina, alzapaños, reflejos en el cristal, ventanas encendidas, luz de contorno en el pelo, sombra del flequillo y canal del libro. |
| Ruta de idiomas (`public/illustrations/learning-path`) | 12 | Sombra lateral, brillos, halos del sol, facetas de montaña y pequeños detalles legibles a tamaño de icono. |
| Compañero (`scripts/companion-art.mjs`, 6 poses) | 6 | Sombra lateral del marcapáginas, puntadas, brillo en el tulipán, brillo en los ojos, nervios de las hojas y sombra en el suelo. Sigue en 7–8 colores. |
| Componentes con SVG en línea | 4 | `LanguageCulture` (EN y KO), `InterviewScene`, `JourneyCoverArt` y `LibraryBookArt`: sombras y brillos con sus propios tokens de tema. |

**Sin cambios, a propósito:**
- el tulipán de marca (`brand-tulip.ts`: `BrandMark`, favicon, loader, PWA), porque es la identidad;
- los iconos de `AppIcon`, que son de línea (trazo 1,9) y ya comparten geometría;
- los emblemas de 36–40 px, donde más detalle restaría legibilidad.

## Peso

| Conjunto | Antes (gzip) | Después (gzip) |
| --- | --- | --- |
| Escenas del diario | 25.106 B (11.367 B) | 44.534 B (16.573 B) |
| Ruta de idiomas | 16.079 B (7.798 B) | 20.252 B (8.915 B) |
| Compañero | 8.112 B (3.059 B) | 11.911 B (3.991 B) |

- Todas son imágenes diferidas: no entran en el arranque ni en la precarga del service worker.
- Los presupuestos de `src/app/storybook.test.tsx` suben con margen:
  - escenas de ruta, de 20.000 a 36.000 B (medido: 31.081 B);
  - escenas de hito, de 8.000 a 10.500 B (medido: 8.994 B).
- El límite de 12 KB por archivo no cambia.
- `svgo` (`pnpm art:optimize`) minifica las dos carpetas; la comparación por píxeles antes y después de svgo da diferencias despreciables (56 píxeles como máximo).

## Revisiones del responsable

**2026-12-07:**
- `reader`: se quitan los trazos añadidos junto a los ojos y dentro de las orejas, que se cruzaban.
- `desk`: la goma y la virola del lápiz se redibujan sobre su eje; el lápiz del bote ya no se monta sobre la punta del grande.

**2026-12-08:**
- **`journey`:** la viajera parecía desarmada (brazos sueltos, mochila delante del cuerpo, pantalón en bloque). Se redibuja el cuerpo; la cara, el pelo, la paleta y el resto de la escena no cambian.
  - Hombros redondeados, cuello más estrecho, cuello de camisa y corbata con nudo.
  - La mano izquierda lleva la mochila por el asa.
  - La mano derecha agarra el asa de la maleta, que se acerca 17 px.
  - Dos piernas con zapatos.
- **`desk`:** el lápiz grande parecía dos piezas superpuestas y tocaba el borde de los papeles. Se redibuja como un solo lápiz recto: goma, virola, cuerpo con cara en sombra y brillo, madera y mina, más su sombra. Queda a unos 28 px de los papeles.
- **`seoul`:** el pico verde no encajaba: era un triángulo plano y la torre parecía colgar del cable. Ahora es la colina de Namsan:
  - cúpula con copas de árboles en la silueta y sombra en el flanco derecho, con el mismo verde y sin colores nuevos;
  - la torre de Namsan se apoya en la cima, con la tinta de la escena;
  - el cable solo cruza la antena.
- **Inicio en escritorio:** las tarjetas del día pasan a filas alineadas (detalle en `docs/QA-DENSIDAD.md`). Un smoke nuevo comprueba a 1440 px que el plan y el compañero, y la palabra del día y el calendario, empiezan y acaban a la misma altura.
- **Pruebas:**
  - tsc, Vitest (1.634), lint, arquitectura y build con presupuestos: en verde;
  - smoke 120/120 y dispositivos 170/170;
  - red visual: cambian 32 capturas (Inicio ancho, Beca, Estudiar y una de Documentos). Se revisaron y aceptaron; ahora pasa 320/320.

**2026-12-08, segunda revisión:**
- **`reader`, manos:** los dedos eran ondas sobre la página y el pulgar asomaba por la esquina. Ahora cada mano sujeta el libro como quien lo enseña: asoma el canto de la mano junto a la tapa y un pulgar corto descansa sobre la página. Se cambian las dos manos para que sean iguales. Sin colores nuevos (la escena sigue en 42).
- **`garden`, escena recortada:**
  - **Causa:** la cabecera de Perfil mide 220 px de alto (140 en móvil) desde el pase de densidad, con proporciones entre 1,27:1 (tablet) y 2,57:1 (desde 1920 px). Con `object-fit: cover`, la escena de 16:10 perdía la cúpula y la mesa.
  - **Arreglo:** el bodegón (cúpula, trofeo, maceta y estrellas) baja al 70 % y queda en una franja central segura (x 147–493, y 80–320). Los trazos se compensan para seguir en 3 px.
  - Una loma a todo el ancho mantiene el suelo, con más hierba y flores abajo.
  - Ahora se ve entera en todas las cabeceras y en el recuadro casi cuadrado de Estudiar.
  - Se mantiene la composición que describe la misión «Describe la ilustración en coreano».
- **Biblioteca, sello «Ex libris»:**
  - **Causa:** «✦ EX LIBRIS ✦» se partía en dos líneas y la segunda salía del círculo; «& GROW» también se partía.
  - **Arreglo:** el sello pasa de 114 a 132 px, ninguna línea se parte y el espaciado entre letras baja de .12em a .06em.
  - Un smoke nuevo comprueba que cada línea queda dentro del círculo.
- **Pruebas:**
  - tsc, Vitest (1.634), lint, arquitectura y build con presupuestos: en verde;
  - smoke 121/121 y dispositivos 170/170;
  - red visual: cambian 29 capturas (Perfil y Estudiar). Se revisaron y aceptaron; ahora pasa 320/320.

**2026-12-09:**
- **`reader`, manos (tercera vuelta):**
  - **Problema:** las manos seguían viéndose raras. Eran un canto vertical suelto junto a la tapa más un pulgar plano, sin muñeca ni brazo que las uniera al cuerpo.
  - **Arreglo:** cada mano agarra el borde del libro.
    - Cuatro dedos se apoyan sobre la página, con el corazón más largo y el meñique más corto.
    - Los dedos siguen la inclinación de las líneas de texto.
    - El dorso queda fuera de la tapa, con los nudillos en el borde.
    - Un puño de camisa (el color del cuello) y la manga de la chaqueta bajan hasta la mesa.
    - Las dos manos son simétricas.
  - Sin colores nuevos: la escena sigue en 42. Pesa 9.139 B tras svgo; svgo solo cambia 11 píxeles de suavizado.
- **Pruebas:**
  - tsc, Vitest (1.634), lint, arquitectura y build con presupuestos: en verde;
  - smoke 121/121;
  - red visual 320/320 sin cambios: ninguna captura muestra esta escena.

## Plan de hoy

Se quita el bloque de texto bajo las tareas: «Día mínimo…», «Racha actual…» y la explicación de la racha. Detalle en `docs/QA-PERFIL-FIJO.md` (revisión 2026-12-06).

## Pruebas

| Comprobación | Resultado |
| --- | --- |
| Paleta, `viewBox`, contorno de tinta y presupuestos de arte | En verde |
| Vitest | 1.634 |
| Lint, arquitectura y build con presupuestos | En verde; JS de arranque 387.408 B (127.386 B gzip) |
| Smoke | 119/119 |
| Dispositivos | 170/170 |
| Red visual | 34 capturas cambian (Inicio, Estudiar y 3 de Documentos con solo el suavizado del texto), revisadas y aceptadas; 320/320 |
