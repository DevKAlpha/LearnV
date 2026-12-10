# Historia 65 · ruta de aprendizaje completa, plegable e inmersiva

Revisión: 9 de diciembre de 2026.

## Historia refinada

Como estudiante de inglés o coreano, quiero ver siempre la ruta completa de cada destreza, poder recortarla al tramo de mi próxima actividad y sentir que avanzo por un camino vivo, para orientarme y motivarme sin perder claridad, estabilidad ni rendimiento en ninguno de los dos temas.

## Decisiones del responsable

- Ruta completa por defecto. «Recortar ruta» deja el paso anterior, el actual y el siguiente, y la elección se guarda en el dispositivo (`learnv-path-view-v1`, solo del dispositivo y fuera de la sincronización).
- Movimiento muy inmersivo, siempre sujeto a la preferencia de movimiento reducido.
- La segunda mejora de Estudiar queda fuera de esta historia.

## Criterios de aceptación

1. Las 22 actividades se ven al entrar. El recorte muestra tres pasos alrededor de la actividad siguiente, mueve el foco a esa actividad y se conserva al recargar. Al ampliar, el foco queda en el botón. Un cambio hecho en otra pestaña recorta o amplía sin mover el foco. La ruta C1, de tres pasos, no tiene botón.
2. Con la ruta completa, «Ir a la actividad NN» lleva a la actividad siguiente cuando es la tercera o posterior. Abajo hay un segundo botón para recortar.
3. Una cinta decorativa de 22 segmentos resume la ruta entera, también cuando está recortada: superado, abierto, bloqueado y actividad siguiente.
4. Cada conexión es un pequeño camino: borde de tinta, firme teñido por la destreza y línea central que indica el estado. Es continua si está superado, discontinua si está abierto y punteada si está bloqueado. C1 la toma dorada de sus variables.
5. La ruta se lee en tramos de cuatro. Una escena cultural con un cartel «Tramo n» abre cada tramo y un motivo de la destreza aparece a mitad, así que el paisaje cambia a lo largo del camino. Hay seis motivos nuevos, compartidos por los dos idiomas.
6. El marcapáginas de tulipán espera junto a la actividad siguiente, en el lado contrario a la escena, y descansa en la última cuando la ruta está completa. La etiqueta de la actividad siguiente lleva el acento y la sombra desplazada.
7. Movimiento ambiental: al entrar en la vista, cada paso se asienta, su anillo se abre, el camino se dibuja hasta el siguiente y la escena aparece. La actividad siguiente late tres veces y luego descansa. Las escenas se desplazan un poco con el scroll donde el navegador admite animaciones ligadas al scroll.
8. Llegada después de aprobar: la página lleva a la nueva actividad y el tulipán se pone orgulloso un momento. Si las celebraciones están activas y se permite el movimiento, salta por un máximo de tres anillos mientras se redibujan los caminos recorridos, y la actividad recién abierta suelta chispas por encima de su etiqueta. Los desbloqueos por la prueba de nivel, las visitas repetidas y los cambios de forma de la ruta no producen llegada.
9. El texto nunca se desvanece. La opacidad solo se aplica a capas decorativas. Sin JavaScript, con movimiento reducido, en pantallas de refresco lento, con colores forzados o al imprimir, la ruta se ve completa y quieta.
10. Los dos temas usan un bloque de variables cada uno. La hoja de la ruta no tiene colores literales fuera de las líneas de variables y conserva dos reglas de tema oscuro.

## Diseño técnico

- `learning-path.css` lleva un bloque de variables por tema: base, avanzado, oscuro y oscuro avanzado. Además define los tintes `--path-tint-*` por destreza en cada tema, porque `--blue` y `--purple` cambian de tono en el tema claro. Los contadores bajaron de 301 a 285 reglas de tema oscuro y de 1.442 a 1.392 colores literales.
- **`learning-path-motion.css`** es la única hoja con el movimiento de la ruta:
  - va entera dentro de `RICH_MOTION_QUERY` (`src/shared/ui/motion-preferences.ts`), la misma condición que usa JavaScript;
  - solo anima `transform`, `opacity` y `clip-path`;
  - sus animaciones son finitas, de 1.600 ms como máximo y con `fill-mode: backwards`;
  - la vigila `learning-path-motion.test.ts`.
- **JavaScript** hace solo tres cosas:
  - **`usePathReveal`:** un único IntersectionObserver que marca `data-seen` una vez por paso.
  - **`usePathArrival`:** un `scrollIntoView` inmediato y un salto con Web Animations, cancelado al desmontar y sin usar su promesa `finished`.
  - **Comparación de instantáneas:** una instantánea por pestaña en `sessionStorage` (`learnv-path-seen-v1`), con una letra por paso. La función pura `planPathArrival` decide el viaje.
- **Antes de aprobar:** `CycleSessionPage` guarda la instantánea anterior al intento si la pestaña todavía no la tenía.
- **Chunk de arranque:** no crece. `pathCelebrationsAllowed` vive en `path-journey.ts`, que solo carga la ruta, y no en `effects.ts`.

## Validación

- **Pruebas unitarias y de DOM:** 1.701 pruebas en 155 archivos. Cubren:
  - la vista y el recorte, con foco, guardado y evento `storage`;
  - tramos, motivos y lado del tulipán, con límites a 280 px;
  - el planificador de llegada: sin instantánea, sin cambios, un paso, solo desbloqueos, longitud distinta, más de tres pasos y ruta completa;
  - la tabla de verdad de las celebraciones, el almacén de sesión con datos corruptos y almacenamiento bloqueado, y el revelado con movimiento y sin él;
  - la llegada con celebraciones y sin ellas, y la guarda de la hoja de movimiento.
- **e2e:** `smoke.spec.ts` incluye el bloque «learning route (story 65)», con 16 pruebas:
  - completa → recortar → recargar → ampliar;
  - `/tests/en` (tema claro) y `/tests/ko` (tema oscuro) a 280, 320, 390, 1280 y 2560 px durante una llegada, sin desbordes al empezar, a los 500 ms y a los 2,6 s, y sin errores de consola;
  - movimiento reducido sin `data-motion`, sin animaciones en el mapa y con el tulipán en su sitio;
  - axe en los dos temas, con la ruta completa y recortada.

  Resultado: smoke y persistencia 140/140, y las de la ruta 48/48 repetidas tres veces. El chequeo de desbordes pasa a ser `horizontalOverflow` en `e2e/helpers.ts`.
- **Dispositivos:** 170/170.
- **Capturas visuales:** cambian las 40 de `/tests/en` y `/tests/ko`. Se revisaron a 280, 390 y 1920 px en los dos temas y se aceptaron como nuevas capturas base. Las 280 restantes no cambian.
- **Presupuesto de arranque:** JavaScript 387.409 B, 1 B más por los nombres de los chunks; CSS 197.545 B, sin cambios.
- **Rendimiento:** CPU 4× más lenta y scroll de la ruta completa en Chromium sobre el servidor de desarrollo. No hay tareas largas. Los tiempos por fotograma son los mismos con las animaciones del mapa activadas o desactivadas: p50 17 ms y p95 33 ms en ambos casos. La diferencia con movimiento reducido (p95 17 ms) también aparece con el mapa quieto, así que no la causa esta hoja.
- **Revisión en navegador local (puerto 5191):**
  - temas claro y oscuro e idiomas inglés y coreano;
  - salto del tulipán fotograma a fotograma;
  - chispas congeladas en tres instantes;
  - celebraciones desactivadas, que mantienen el scroll pero no el salto;
  - movimiento reducido, todo quieto;
  - 280 px con un viaje de tres pasos.

## Límites conocidos

- La llegada se comprobó sembrando la instantánea que guarda `CycleSessionPage`. No se completó un ciclo real en el navegador durante esta revisión: el enlace entre el ciclo y la ruta lo cubren TypeScript y las pruebas de `rememberPathBeforeAttempt`.
- No se midió la fluidez en hardware móvil real.
- Los navegadores sin la característica `update` o sin animaciones ligadas al scroll muestran la ruta quieta o sin paralaje. Sin `sessionStorage` no hay llegada. En los tres casos la ruta funciona igual.
