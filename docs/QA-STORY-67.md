# Historia 67 · actividades: diseño por tipo, voces neuronales grabadas y explicaciones al fallar y al acertar

Revisión: 10 de diciembre de 2026.

## Petición

- **Aspecto:** cada tipo de actividad debía verse distinto. Partía de «Find the mistake and correct it», con palabras sueltas sobre mucho espacio vacío.
- **Voces:** sustituir las voces del navegador por otras más humanas, con el acento del idioma que se practica.
- **Fallos repetidos:** explicar la forma idónea de hacerlo y cómo corregir el error.
- **Aciertos:** al responder o pronunciar bien, una explicación breve de por qué se dice o escribe así.

### Decisiones del responsable (10 de diciembre de 2026)

| Tema | Decisión |
| --- | --- |
| Voces | Neuronales grabadas: inglés británico, inglés estadounidense y coreano de Seúl. Se sirven como archivos estáticos y la voz del dispositivo queda de respaldo. El 12 de diciembre se descartó Azure AI Speech (exige cuenta, tarjeta y cuotas) a favor de modelos abiertos que se ejecutan una vez en el equipo del responsable, sin cuentas ni costes. Voces elegidas escuchando muestras: Emma (británico), Michael (estadounidense), F2 y M1 de Supertonic (coreano). |
| Fallos repetidos | Tras la explicación, otro fallo muestra «Cómo se corrige». El alumno sigue teniendo que producir la respuesta y el ítem puntúa 0. |
| Al acertar | Una línea «Por qué», breve y siempre visible. |

## Qué cambia

### Explicaciones (commits `9b0338b` y `39f5eb9`)

- **«Cómo se corrige»:** aparece tras la explicación socrática y un fallo más. Muestra:
  - «Tu respuesta», con las palabras que cambian tachadas;
  - «Forma correcta», con la parte clave resaltada;
  - «Escúchalo»;
  - la regla del concepto;
  - los pasos del método para ese tipo de actividad;
  - «Ahora escríbela o elígela tú para seguir».

  La escalera y la puntuación no cambian: primera vez 1, con pistas 0,5 y tras la explicación 0.
- **Al acertar:** el panel muestra:
  - la forma correcta;
  - «Por qué», con la razón de la opción elegida o, si no la hay, la regla;
  - «Escúchalo»;
  - «Ver más», con la lección, el ejemplo y las razones de las demás opciones.
- **Pronunciación:** en la producción oral, con al menos la mitad de las palabras clave, aparece «Por qué suena así» con las reglas de los conceptos de pronunciación de la etapa.
- **Contrato pedagógico:** `docs/LEARNING-METHOD.md` (paso 5 y «Al acertar»).

### Diseño por tipo de actividad (commit `a8f0b79`)

- **Cabecera:** chip con el tipo (icono y nombre), teñido por destreza.
- **Superficie de trabajo:**
  - propia, con borde discontinuo;
  - verde con un sello ✓ al resolver;
  - un temblor corto tras cada fallo;
  - sin movimiento si se ha elegido reducirlo.

| Tipo | Forma |
| --- | --- |
| Corrección de errores | La frase como una línea de palabras pulsables (la elegida, con subrayado ondulado). La corrección se escribe debajo, junto a la palabra tachada. Al resolver, la palabra tachada y la corrección aparecen dentro de la frase. |
| Hueco | El campo va dentro de la frase y su ancho depende de la respuesta (`ch` en inglés, `em` en coreano). |
| Orden de la frase | Un hueco discontinuo por cada bloque que falta colocar. |
| Parejas | Tarjetas numeradas: palabra, conector y selector. |
| Opción múltiple y escucha | ✓ en la correcta y ✗ en las probadas. |
| Par mínimo | Dos fichas grandes. Al resolver, cada palabra se puede escuchar para contrastarlas. |
| Diálogo | Burbujas: el interlocutor a la izquierda y las respuestas a la derecha. |
| Transformación y traducción | La frase de origen como tarjeta con una flecha hacia el idioma de la respuesta. |

- **Confianza:** «Seguro» y «Dudando» pasan a ser un control segmentado.
- **CSS:** `src/styles/exercise-kinds.css`, solo con variables del tema y sin reglas nuevas de tema oscuro.
- **A 280 px:** la corrección pasa debajo de la palabra larga coreana en lugar de aplastar el campo.

### Voces neuronales grabadas (commits `18ff1b3` y `d8b1d1e`)

- **Qué voz suena:**
  - Un texto con clip grabado suena con la voz neuronal: británica por defecto, estadounidense si se elige y coreana de Seúl.
  - Si el alumno eligió una voz del dispositivo, o el acento no tiene grabación, suena la del dispositivo. También cuando falta el clip o falla.
  - Nunca suenan dos voces a la vez.
- **Reproducción:**
  - El clip se descarga entero antes del toque y suena desde memoria. Así `play()` ocurre dentro del toque, como exige iOS.
  - El ritmo (0,85 / 0,98 / 1,08) se aplica sin cambiar el tono.
- **Lo que ve el alumno:** el reproductor indica qué voz lee («Emma · Reino Unido · Voz neuronal grabada»). En «Personalizar voz», un aviso aclara que las voces se generaron con modelos abiertos (Kokoro y Supertonic), que no son personas reales y que al escucharlas no se envía nada.
- **Aclaraciones entre paréntesis:** nunca se leen, ni en los clips ni con la voz del dispositivo (`spokenText`). Por ejemplo, de «잘 먹었습니다. (después de comer)» solo se lee la frase coreana.
- **Voces del dispositivo:** las antiguas voces de escritorio de Windows (David, Zira, Mark, George, Hazel, Susan, Heami) pasan detrás de cualquier otra voz del idioma.
- **Service worker:** las peticiones por rangos de bytes van a la red y solo se guardan respuestas completas. Los mp3 no se precachean; se guardan tras la primera escucha.
- **Generador:** `tools/voices/generate.mjs` reúne los textos fijos que se leen en voz alta (`src/infrastructure/data/voice-texts.ts`):
  - el audio de entrada de cada etapa, sus guiones de escucha y el modelo oral de las etapas de habla;
  - el audio de los ítems y los modelos de shadowing;
  - toda forma correcta que se puede escuchar.

  Graba cada texto en cada acento, en este equipo y con modelos abiertos:

  | Acento | Motor | Voz |
  | --- | --- | --- |
  | en-GB | Kokoro-82M v1.0 (Apache-2.0), ONNX q8, 24 kHz | Emma (`bf_emma`) |
  | en-US | Kokoro-82M v1.0 | Michael (`am_michael`) |
  | ko-KR | Supertonic 2 (código MIT, pesos OpenRAIL-M), ONNX, 44,1 kHz | Haeun (F2) y Minjun (M1), alternando según el texto |

  - Cada texto se lee frase a frase con una pausa de 0,3 s, se recorta el silencio de los extremos, se normaliza el pico y se guarda en mp3 mono a 48 kbps.
  - El inglés va un poco más lento de lo normal (0,95), el ritmo con el que se aprobaron las muestras.
  - Los dos motores traen versiones distintas de ONNX Runtime, así que cada uno corre en su propio proceso.
  - `tools/voices` tiene su propio `package.json`, fuera del espacio de trabajo de pnpm: sus dependencias (unos 880 MB con los binarios de ONNX Runtime) y los modelos (unos 360 MB) nunca llegan a la app ni al repositorio.
- **Test de cobertura:** `src/app/voice-clips.test.ts` comprueba, en cuanto hay clips:
  - que cada texto tiene clip en cada acento;
  - que no hay clips huérfanos;
  - que cada clip ocupa menos de 320 KB (unos 53 s a 48 kbps; las lecturas más largas rondan los 45 s) y el total menos de 40 MB (35 MB hasta el 20 de diciembre).

  Mientras los manifiestos estén vacíos, esa parte se omite.

## Ampliación: voces grabadas en el resto de la app (20 de diciembre de 2026)

### Petición

Los audios de demostración fuera de la práctica seguían sonando con la voz del dispositivo. Debían usar las mismas voces neuronales grabadas.

### Decisión del responsable

Grabar también las sílabas coreanas con consonante final, aunque el total de clips pase de 35 MB.

### Qué cambia

- **Ahora suenan con voz grabada:**
  - la palabra del día, en coreano e inglés;
  - las tres frases de cada fiesta del calendario cultural;
  - las tarjetas de Repaso;
  - en Hangul: las letras, el constructor de sílabas, los ejemplos de consonante final y de enlace, y los pares mínimos de vocales.
- **Pronunciación rápida:** `useQuickSpeech` usa siempre los clips grabados; antes solo lo hacía en las sesiones de práctica. Si el alumno eligió una voz del dispositivo, o falta o falla el clip, lee la del dispositivo.
- **Sílabas sueltas:**
  - **Qué se graba:** las 3.192 formas en que puede sonar una sílaba aislada (19 iniciales × 21 vocales × sin final o con uno de los 7 sonidos finales). Cubren las 11.172 sílabas: «밖» suena con el clip de «박», «닭» con el de «닥» y «좋» con el de «졷», porque aisladas se pronuncian igual (`soundingSyllable`).
  - **Fuera del manifiesto:** la app las encuentra por su clave (`findVoiceClip`). Así el manifiesto coreano sigue en 5 KB comprimido; con las sílabas dentro rondaría los 40 KB, y la portada lo descarga.
  - **Sin duplicados:** una sílaba suelta ya no se graba como texto del manifiesto.
- **Una voz fija:** Haeun (`STEADY_KOREAN_VOICE`) lee las sílabas y los ejercicios de Hangul. En los pares mínimos, si cada palabra tuviera su propia voz, el alumno acabaría reconociendo la respuesta por la voz. El generador vuelve a grabar un clip cuando cambia la voz fijada para él.
- **Datos:** los ejemplos de consonante final, de enlace y los pares mínimos pasan de `HangulPage.tsx` a `src/infrastructure/data/hangul-drills.ts`, para que el generador los lea.
- **Generador:** reúne también el mazo de Repaso, las frases del calendario y los ejercicios de Hangul (`voiceTexts`), además de las sílabas (`syllableTexts`).

### Validación

- **Grabación** en el equipo nuevo:
  - 3.342 clips en 126 min: 76 coreanos y 3.188 sílabas con Supertonic (unos 2,3 s por clip en este equipo, frente a 0,7 s en el anterior) y 86 ingleses con Kokoro.
  - 7 clips coreanos se grabaron de nuevo con Haeun y uno quedó huérfano y se borró (`--prune`).
  - Total: 31,3 MB, de ellos 8,4 MB de sílabas (2,7 KB de media y 5,6 KB como máximo).
- **Pruebas:** 1.790 en 166 archivos, incluida la cobertura de clips. Comprueban:
  - que cada texto de esas pantallas tiene clip o es una sílaba;
  - que los pares mínimos usan la voz fija;
  - que existe cada sílaba.
- **e2e:**
  - Una prueba nueva toca la palabra del día, una frase del calendario y, en Hangul, «ㅏ», «밖» y «음악». Las tres piden su clip («밖» pide el de «박») y la voz del dispositivo no habla.
  - Smoke, persistencia y dispositivos: 320/320 con 2 procesos (235 en los proyectos de Chromium y 85 en los de iPhone e iPad, con WebKit). Con los 6 procesos por defecto, este equipo da fallos sueltos que cambian en cada pasada y pasan al repetirlos.
- **Arranque:** JavaScript 389.019 B (127.774 B comprimido) y CSS 198.100 B, dentro del presupuesto.

### Tomas cortadas (corregido el mismo día, tras el despliegue)

- **Síntoma:** la revisión en producción encontró 152 clips coreanos de unos 0,1 s, un clic en lugar de la palabra.
  - 149 eran sílabas, entre ellas 성, 초, 파, 로, 임 y 박.
  - Los otros eran textos: «가족» (60 ms) y dos de la práctica que ya venían del primer lote, `ko-reading-01-05` y `ko-vocabulary-04-08`.
- **Causa:** Supertonic parte de ruido aleatorio y, de vez en cuando, corta un texto corto. Al repetirlos, salen bien.
- **Generador:** si una toma de Supertonic dura menos de lo plausible (120 ms por sílaba coreana y nunca menos de 300 ms), la repite. Hace hasta 5 tomas y guarda la más larga.
- **Test:** ahora falla si un texto dura menos de 100 ms por sílaba (250 ms como mínimo) o si un clip de sílaba pesa menos de 1.500 B (0,25 s).
- **Regrabación:** se borraron y regrabaron los 154 clips cortados, en 7,8 min, y otras 8 sílabas de entre 0,25 y 0,3 s que no acaban en ㄱ, ㄷ ni ㅂ.
  - Quedan 170 sílabas de entre 0,25 y 0,3 s, todas acabadas en ㄱ, ㄷ o ㅂ, que al final de sílaba no se sueltan y suenan cortas.

## Grabar o regenerar las voces

Recuento actual (`npm run voices -- --dry-run` en `tools/voices`):

| Acento | Textos | Caracteres |
| --- | --- | --- |
| en-GB | 421 | 20.926 |
| en-US | 421 | 20.926 |
| ko-KR | 426 | 7.858 |
| ko-KR, sílabas (fuera del manifiesto) | 3.192 | 3.192 |

1. En `tools/voices`, instalar una vez: `npm install`. La primera ejecución descarga los modelos de Hugging Face.
2. Probar con `npm run voices -- --limit=3` y escuchar los clips.
3. Grabar lo que falta con `npm run voices`. Es incremental: si se corta, se vuelve a lanzar. En CPU, el coreano va de unos minutos a dos horas si hay que grabar todas las sílabas; el inglés tarda alrededor de una hora.
4. Después de cambiar contenido, regenerar con `npm run voices -- --prune`. El test de cobertura falla hasta que se haga.
5. Hacer commit de `public/audio/voices/**`.

## Validación

- **Pruebas:** 1.747 pruebas en 162 archivos (1 omitida: la cobertura de clips hasta que se graben). Cubren:
  - solución, diferencia por palabras y porqué de cada tipo;
  - «revelado» tras la explicación;
  - paneles del coach;
  - hueco en línea, corrección en línea y huecos del orden;
  - clave y manifiesto de clips, respaldo y canal único de voz;
  - reproductor con clip;
  - voces robóticas al final.
- **e2e:** smoke y persistencia 144/144, dispositivos 170/170 y visual 320/320 sin cambios (las sesiones no tienen capturas base).
  - **Sesión** (temas claro y oscuro): fallar hasta «Cómo se corrige», resolver con la forma correcta y ver «Por qué». Axe sin infracciones graves en los dos paneles.
  - **Voz:** con un manifiesto y un clip simulados suena la voz grabada, no la del dispositivo, y no hay errores de consola. Sin manifiesto, lee la voz del dispositivo.
- **Capturas revisadas:**
  - el primer ítem de 8 etapas (corrección de errores, hueco, orden, escucha y dictado, en inglés y coreano), en los dos temas a 390 y 1.280 px;
  - a 280 px, el hueco y la corrección coreana;
  - el panel «Cómo se corrige» (claro, 1.280 px) y el panel «Por qué» (oscuro, 390 px);
  - el reproductor nuevo en los dos temas a 390 px.
- **Presupuesto de arranque:** el JavaScript pasa de 387.409 a 387.412 B y el CSS no cambia (197.509 B). La sesión, los estilos de los tipos y el reproductor siguen siendo diferidos.
- **Contadores de estilo:** sin reglas nuevas de tema oscuro ni colores literales.
- **Voces grabadas (12 dic):**
  - **Grabación:** 1.117 clips con `tools/voices/generate.mjs` en este equipo, 59,6 min (casi todo Kokoro en CPU; Supertonic grabó los 361 coreanos en unos 4 min). Se repartieron así:

    | Acento | Clips | Tamaño |
    | --- | --- | --- |
    | en-GB | 378 | 7,2 MB |
    | en-US | 378 | 8,0 MB |
    | ko-KR | 361 | 6,5 MB |

    En total son 21,7 MB a unos 49 kbps.
  - **Clips largos:** 21 clips pasan de 120 KB. Son las lecturas largas, de 25 a 43 s, así que el límite por clip sube a 320 KB.
  - **Service worker:** los mp3 no se precachean; se guardan tras la primera escucha.
  - **Decodificación:** Chromium decodificó 1 de cada 7 clips (160) sin fallos, y la duración difiere de la del manifiesto 72 ms como máximo.
  - **Pruebas:** 1.753 pruebas en 162 archivos, ya sin omitidas: la cobertura de clips está activa. Smoke y persistencia dieron 145/145, dispositivos 170/170 y visual 320/320 sin diferencias.
  - **App compilada con los archivos reales:** la escucha de `en-listening-01` suena con «Emma · United Kingdom · Recorded neural voice» (39 s) y la de `ko-listening-01` con «Haeun · Korea · standard Korean · Recorded neural voice» (23 s). Las dos respuestas fueron 200, sin la voz del dispositivo y sin errores de consola.
  - **Arranque:** sin cambios (JavaScript 388.271 B, CSS 196.104 B).

## Notas

- **Dos reproductores en las sesiones de escucha:** el del audio del ciclo y el del ítem aparecen a la vez. Ya ocurría antes de esta historia.
- **Botón flotante del tablero:** a 390 px, la burbuja de la compañera queda bajo él. También ocurría antes.
