# QA · Densidad compacta y fluidez (2026-12-02)

**Petición del responsable.** Los contenedores tenían demasiado espacio y había huecos muertos. Todo debía ser lo bastante compacto para mostrarse entero y con claridad sin ocupar mucha pantalla en ningún dispositivo, y había que recuperar la sensación de fluidez.

**Alcance.** Es un refinamiento: se mantiene el mundo visual «The Tulip Travel Journal» y solo se corrige la densidad.

## Resultado: altura de cada página

| Ruta | Móvil 390 px | Escritorio 1920 px |
| --- | --- | --- |
| `/` Inicio | 6.111 → 5.219 (−15 %) | 4.497 → 3.329 (−26 %) |
| `/gks` Beca | 5.391 → 4.908 (−9 %) | 5.046 → 3.812 (−24 %) |
| `/study` Estudiar | 5.162 → 4.727 (−8 %) | 3.750 → 2.998 (−20 %) |
| `/study/english` | 6.198 → 3.672 (−41 %) | 4.535 → 3.478 (−23 %) |
| `/study/korean` | 7.790 → 3.793 (−51 %) | 5.515 → 3.947 (−28 %) |
| `/study/interviews` | 5.764 → 5.358 (−7 %) | 5.067 → 4.104 (−19 %) |
| `/study/hangul` | 4.992 → 4.850 (−3 %) | 4.115 → 3.383 (−18 %) |
| `/checklist` Documentos | 4.139 → 3.752 (−9 %) | 3.159 → 2.167 (−31 %) |
| `/profile` Perfil | 8.193 → 5.956 (−27 %) | 7.003 → 3.237 (−54 %) |
| `/study/missions` | 2.191 → 2.105 (−4 %) | 1.718 → 1.404 (−18 %) |

**Hangul y la práctica** cambian poco porque su contenido son tablas y ejercicios que ya eran densos.

## Qué se cambió

### Ritmo común
- **Separación entre secciones** (`--section-gap`): de 24–32 px a 16–24 px.
- **Paneles:** relleno de 14–22 px, antes 16–28 px.
- **Titulares de portada y cabecera:** un 25–35 % más bajos.
- **Ilustraciones de cabecera:** 140 px en móvil (antes 220) y 220 px en escritorio (antes 280).

### Escritorio
- **Letra base:** 16–17 px; antes 18–19 px, y hasta 22 px desde 1600 px.
- **Ancho:** el espacio extra va al contenido (página de hasta 1320 px).
- **Dos columnas:**
  - **Inicio:** las tarjetas del día van en filas alineadas (revisión 2026-12-08, a petición del responsable; antes eran columnas estilo periódico). Las tarjetas de una misma fila empiezan y acaban a la misma altura, con el contenido arriba:
    1. el plan de hoy y el compañero;
    2. el ciclo GKS, a todo el ancho;
    3. la palabra del día y el calendario cultural.
  - **Perfil:** los paneles, en dos columnas equilibradas estilo periódico.
  - El orden del DOM, y con él el del teclado y el lector de pantalla, no cambia.
- **Beca:** usa el ancho completo y pone la línea temporal junto a la tarjeta del ciclo; el radar ya no deja media fila vacía.
- **Vídeo de entrevistas:** hasta 760 px de ancho.

### Sin cajas vacías
- **Tomos bloqueados:** una línea con candado y cómo abrirlos; antes, una caja de ilustración vacía.
- **Pegatinas:** las conseguidas siguen visibles y las que faltan van en un desplegable «N por descubrir: cómo conseguirlas».
- **Recursos de estudio:**
  - sin altura mínima de 320 px;
  - fila deslizable en móvil;
  - tres por fila desde 1100 px.
- **Plazos de documentos:** el botón «Añadir al tablero» va en la misma fila.

### Pantallas estrechas
- **Botón de herramientas flotantes:** por debajo de 360 px, el titular y la primera acción se apartan de él.
- **Desplegables del laboratorio de escritura:** mantienen 44 px de alto.

### Fluidez
- **Barras fijas** (superior, selector de idioma y navegación inferior, en los dos temas):
  - ya no desenfocan lo que pasa por debajo; un `backdrop-filter` en una superficie fija se recalcula en cada fotograma de scroll, y es el coste de fluidez más claro en móviles modestos;
  - sus fondos pasan a ser opacos con los mismos colores;
  - no queda ningún desenfoque en las rutas medidas, ni en móvil ni en escritorio, en ninguno de los dos temas.
- **CSS de arranque:** 204.903 → 204.450 B.

## Rendimiento medido frente a 0.1AV

| Medida | Resultado |
| --- | --- |
| LCP en Lighthouse móvil, mediana de 5 | Igual o mejor. `/profile`: 3,81 → 3,38 s. Resto de rutas: sin cambios. |
| TBT de Home en Lighthouse | Muy variable en esta máquina: según la tanda, favorable a una build o a la otra. |
| Trazas en Chrome con CPU 4× | Tareas largas equivalentes en las dos builds. |
| Scroll en esta máquina | 60 fps en las dos builds. |
| Fotogramas para recorrer Home | 110 en lugar de 133, por ser más corta. |

**Lo que no se ha podido medir:** el beneficio de quitar los desenfoques depende de la GPU del móvil, y aquí no se reproduce.

## Verificación

- **Pruebas:**
  - Vitest: 1.630;
  - `tsc`, ESLint y arquitectura;
  - build con presupuestos: JS de arranque 127.012 B gzip, CSS 204.450 B.
- **Smoke con axe y contraste:** 126/126.
- **Matriz de dispositivos:** 170/170 (desbordes, objetivos táctiles, letra de 12 px y herramientas flotantes).
- **Red visual:** 320 capturas regeneradas tras revisar una muestra por tamaño y tema.
- **DESIGN.md:** recoge la nueva regla de raíz en escritorio y las reglas de densidad.
