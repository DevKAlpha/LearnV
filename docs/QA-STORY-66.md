# Historia 66 · cabecera de la ruta: textos que caben y una escena por idioma

Revisión: 9 de diciembre de 2026.

## Petición

En la cabecera de la ruta de inglés, algunos textos se salían de su contenedor. En las dos rutas, la cabecera debía llevar un SVG del idioma y su cultura que la decorase sin restar legibilidad.

## Hallazgos y ajustes

| Hallazgo | Ajuste |
| --- | --- |
| Desde 390 px, el enlace «Back to Study» / «Volver a Estudiar» quedaba pegado a la etiqueta del idioma: 0 px de separación y alturas desalineadas. | Comparten una fila flexible (`test-path-topline`) con 10 × 16 px de separación, alineada al centro, que se parte en dos líneas si no cabe. |
| «completed» y «completadas» se salían del círculo de progreso (75 px). En escritorio la etiqueta sube a 14 px, y las dos líneas se repartían la altura, así que la etiqueta quedaba demasiado abajo. | El círculo se mide en `em` de la etiqueta (`max(96px, 8.5em)`, 102 px en móvil y 119 px en escritorio). Las dos líneas se centran juntas (`align-content: center`) y la palabra no se corta. |
| El título coreano se partía delante del «·» («TOPIK I → II» / «· 한국어 역량»). | Si el título tiene « · », cada parte va en un bloque que no se corta por dentro: «TOPIK I → II ·» / «한국어 역량». El texto y el nombre accesible no cambian. |

## Escenas

- `public/illustrations/path-header/en.svg`: torre del reloj, banderines, té sobre libros, cabina roja y bocadillo de conversación.
- `public/illustrations/path-header/ko.svg`: hanok con tejado de giwa y viga de dancheong, farolillos, rama de caquis, la torre de Namsan sobre la colina y una vasija luna.
- Son originales, en el mismo estilo plano con tinta que la ruta y sin texto, filtros ni recursos externos. Pesan 2.130 y 2.301 bytes y usan 12 y 15 colores (`illustration-palette.test.ts`, límite `path-header: 15`).
- La escena es decorativa (`alt=""`, `aria-hidden`) y tiene su propia celda de la rejilla, así que nunca queda detrás de un texto:
  - Por debajo de 1.120 px va junto al círculo de progreso, bajo el título, con 260 px como máximo.
  - Desde 1.120 px se coloca entre el título y el círculo, con un ancho de 220 a 320 px.
- Funciona igual en la ruta inicial y en la avanzada (C1), en los dos temas.

## Validación

- **Medición en el navegador:**
  - interfaz en español, inglés y coreano, rutas `/tests/en` y `/tests/ko`, a 280, 390, 768, 1024, 1120, 1280, 1920 y 2560 px;
  - las cuatro esquinas de la etiqueta del círculo quedan dentro del círculo;
  - la escena no se solapa con el bloque del título;
  - ningún texto de la cabecera se sale de ella;
  - el enlace y la etiqueta del idioma ya no se tocan.
- **Capturas de la cabecera** en los dos temas y en la fase avanzada: inglés a 390 px, coreano a 1.280 px.
- **Pruebas:** 1.707 en 156 archivos. Incluyen la estructura de la cabecera (fila superior, escena entre el título y el círculo, título coreano por partes) y el tamaño y la seguridad de las escenas.
- **e2e:** smoke y persistencia 140/140, dispositivos 170/170.
- **Capturas visuales:** cambian las 40 de `/tests/*`. Se revisaron, incluidos el plegable de 280 px y el móvil en horizontal, y se aceptaron como nuevas capturas base.
- **Presupuesto de arranque:** el JavaScript no cambia y el CSS baja 36 bytes, porque desaparece un selector que ya no se usaba.
