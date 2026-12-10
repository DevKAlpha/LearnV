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
| Voces | Neuronales grabadas con Azure AI Speech: inglés británico, inglés estadounidense y coreano de Seúl. Se sirven como archivos estáticos y la voz del dispositivo queda de respaldo. El responsable crea la cuenta y la clave. |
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
- **Lo que ve el alumno:** el reproductor indica qué voz lee («Sonia · Reino Unido · Voz neuronal grabada»). En «Personalizar voz», un aviso aclara que las voces se generaron con Azure AI Speech, que no son personas reales y que al escucharlas no se envía nada.
- **Voces del dispositivo:** las antiguas voces de escritorio de Windows (David, Zira, Mark, George, Hazel, Susan, Heami) pasan detrás de cualquier otra voz del idioma.
- **Service worker:** las peticiones por rangos de bytes van a la red y solo se guardan respuestas completas. Los mp3 no se precachean; se guardan tras la primera escucha.
- **Script:** `scripts/generate-voices.mjs` reúne los textos fijos que se leen en voz alta (`src/infrastructure/data/voice-texts.ts`):
  - el audio de entrada de cada etapa, sus guiones de escucha y el modelo oral de las etapas de habla;
  - el audio de los ítems y los modelos de shadowing;
  - toda forma correcta que se puede escuchar.

  Graba cada texto en cada acento con dos voces por acento, que alternan según el texto: Sonia y Ryan (en-GB), Ava y Andrew (en-US), SunHi e InJoon (ko-KR).
- **Test de cobertura:** `src/app/voice-clips.test.ts` comprueba, en cuanto hay clips:
  - que cada texto tiene clip en cada acento;
  - que no hay clips huérfanos;
  - que cada clip ocupa menos de 120 KB y el total menos de 35 MB.

  Mientras los manifiestos estén vacíos, esa parte se omite.

## Pendiente: grabar las voces (necesita la clave del responsable)

Recuento actual (`node scripts/generate-voices.mjs --dry-run`):

| Acento | Textos | Caracteres |
| --- | --- | --- |
| en-GB | 378 | 20.113 |
| en-US | 378 | 20.113 |
| ko-KR | 363 | 7.694 |

En total son 1.119 clips y unos 48.000 caracteres, dentro del nivel gratuito F0 (500.000 caracteres al mes).

1. Crear en Azure un recurso **Speech** (AI Speech), plan F0.
2. Crear en la raíz del repositorio el archivo `.env.voices.local`. Git ya lo ignora por el patrón `*.local`. Debe contener:
   ```
   AZURE_SPEECH_KEY=<clave 1 del recurso>
   AZURE_SPEECH_ENDPOINT=https://<recurso>.cognitiveservices.azure.com
   ```
   En lugar del endpoint vale `AZURE_SPEECH_REGION=<región>`.
3. Grabar una muestra con `node scripts/generate-voices.mjs --limit=12` y escucharla.
4. Grabar el resto con `node scripts/generate-voices.mjs`. Es incremental: si se corta, se vuelve a lanzar. El plan F0 admite 20 peticiones cada 60 segundos y ese límite no se puede ampliar. Por eso el script deja 3,1 s entre peticiones y la ejecución completa tarda alrededor de una hora (con un recurso S0, `--pace=0`). Las cuotas de Voice Live, LLM Speech y voz a texto no se aplican aquí: la app nunca llama a Azure; solo lo hace este script, una vez.
5. Después de cambiar contenido, regenerar con `node scripts/generate-voices.mjs --prune`.
6. Hacer commit de `public/audio/voices/**`.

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

## Notas

- **Dos reproductores en las sesiones de escucha:** el del audio del ciclo y el del ítem aparecen a la vez. Ya ocurría antes de esta historia.
- **Botón flotante del tablero:** a 390 px, la burbuja de la compañera queda bajo él. También ocurría antes.
