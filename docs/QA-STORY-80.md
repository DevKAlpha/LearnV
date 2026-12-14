# Historia 80 · avisos de certificaciones vigentes que suman puntos en la GKS

Revisión: 13 de diciembre de 2026.

## Petición

> Un sistema de notificaciones que le diga al usuario cuando exista una certificación vigente que le sume puntos en el proceso de la beca.

### Decisiones por defecto (plan aprobado el 13 de diciembre de 2026)

| Tema | Decisión |
| --- | --- |
| Canal | Avisos dentro de la app, en Inicio y en Beca. Además, notificación del sistema si la persona la activa y el navegador da permiso, mientras LearnV está abierta o instalada y activa. Con la app cerrada del todo no hay aviso: eso necesita Web Push y un servidor (fase 5, #86). |
| Actualización | Los avisos se calculan al abrir la app con el catálogo publicado (`no-cache`). Las convocatorias se añaden a mano en cada ciclo, comprobadas en la fuente oficial. Arreglar el radar automático queda en #12. |
| Fechas | Nunca se inventan. Una prueba con convocatorias pero sin fechas publicadas aparece como «pendiente», con su web oficial, y no genera aviso. |

## Qué cambia

### Reglas (commit `432839d`, `src/domain/models/certification-notices.ts`)

- **Qué cuenta:** solo las pruebas que la GKS puntúa (`gksUse: "scoring"`: TOPIK, TOEFL iBT, IELTS Academic) cuyo resultado llega antes del cierre de la solicitud que la persona prepara y sigue siendo válido entonces. El ciclo sale de `useGksCycle`: año de ingreso, cierre de la solicitud y si ese cierre es estimado.
- **Convocatorias (TOPIK):** el aviso aparece 7 días antes de abrir la inscripción («Inscripción a punto de abrir») y dura hasta su cierre («Inscripción abierta»). Una convocatoria cuyo resultado llega tarde no avisa.
- **Pruebas a demanda (TOEFL, IELTS):** un aviso por ciclo hasta el último día útil, que es el cierre de la solicitud menos los días hasta el resultado y 7 días de margen. Si se descarta, vuelve una sola vez cuando quedan 30 días o menos (id `…:final`).
- **Validez:** si un resultado obtenido hoy caducaría antes del cierre, todavía no se avisa.
- **Orden:** primero la fecha límite más cercana.

### Datos del catálogo

`public/data/gks-certification-catalog.json` y su copia de respaldo admiten tres campos opcionales:
- `sessions`: id, apertura y cierre de la inscripción, examen, resultados, fuente y fecha de verificación;
- `resultDays`;
- `validityMonths`.

El validador (`isOpportunity`) solo los acepta bien formados: fechas reales y en orden, fuente https, ids únicos y valores enteros dentro de rango.

Valores comprobados el 13 de diciembre de 2026:

| Prueba | Dato | Fuente |
| --- | --- | --- |
| TOEFL iBT | `resultDays: 8`. ETS da unas 72 h; sus FAQ citan hasta 4–8 días, así que se usa el máximo. Validez 24 meses. | ets.org, páginas de resultados de TOEFL iBT |
| IELTS Academic | `resultDays: 13` (en papel; en ordenador, 1–5 días). Validez 24 meses. | ielts.org y British Council |
| TOPIK | `sessions: []`. Ninguna sede española publica convocatorias de 2027: UCM y UAB solo listan el 108.º TOPIK (17 oct 2026) y el Instituto Rey Sejong no da fechas. Validez 24 meses. | ucm.es/idiomascomplutense/topik-1, webs.uab.cat/topik/inscripcion, topik.institutosejong.com |

### Estado, notificaciones y trabajador (commit `b559c53`)

- **Estado:** `learnv-certification-notices-v1` guarda `dismissed`, `notified` y `system`. Es solo del dispositivo (en `DEVICE_ONLY`), porque el permiso es de cada navegador. Conserva como máximo 60 ids por lista.
- **`useCertificationNotices`:** calcula los avisos y los pendientes, y permite descartar y activar o desactivar las notificaciones. El permiso se pide dentro del clic. Al activarlas, los avisos que ya están en pantalla no se vuelven a enviar.
- **Envío:** el vigilante (`CertificationNoticeAlerts`) va en las mejoras diferidas y solo se carga si la persona activó las notificaciones, nunca en el build de QA. Envía cada aviso nuevo una vez y vuelve a comprobar al cambiar el día o al volver a la app.
- **Clic en la notificación:** `sw.js` abre la ruta que la notificación indica (`gks#certification-notices`), solo si es una ruta simple dentro del alcance de la app. Si no lo es, abre Inicio. Con una ventana ya abierta, navega en ella.
- **Carga del catálogo:** `loadCertificationCatalog` funciona igual que antes (log, copia de seguridad y respaldo), pero las pantallas montadas a la vez comparten una sola petición.

### Pantallas (commits `103aadc` y `288d785`)

- **Beca:** un bloque tras el radar, visible sin abrir la guía plegada de certificaciones. Cada aviso muestra:
  - tipo y días restantes;
  - nombre;
  - fecha límite y, si las hay, fechas de examen y resultados;
  - ciclo al que sirve y banda máxima («Suma en la GKS: IELTS 8.0+ → 90%»);
  - «Fecha estimada» si el cierre de la GKS no está confirmado;
  - «Web oficial» y «Descartar». Al descartar, el foco vuelve al título del bloque.

  Debajo, los pendientes y la sección «Notificaciones del sistema». Si el permiso está bloqueado o no existe, se explica en lugar de ofrecer el botón.
- **Inicio:** una tarjeta compacta tras la del ciclo, cargada después del hero, solo si hay avisos. Enlaza a `/gks#certification-notices`. En pantallas anchas ocupa las dos columnas, como la del ciclo.
- **QA:** nada de esto aparece en el build de QA (`isLearningQa`), donde `/gks` no existe.
- **Fuera de línea:** los tres chunks nuevos están en `CORE_CHUNKS` y se precachean. Si aun así fallan, sus imports diferidos no muestran nada.
- **Estilos:** utilidades Tailwind con los tokens compartidos, sin reglas nuevas de tema oscuro ni colores literales. La única regla nueva de CSS es la de ancho completo en `large-screens.css`.
- **Textos:** `src/infrastructure/i18n/certification-notice-copy.ts`, en es, en y ko.

## Validación (13 de diciembre de 2026)

- `npx tsc -b`, lint, arquitectura: sin errores.
- Vitest: 166 archivos, 1.777 pruebas. Las nuevas cubren:
  - reglas (ventanas, resultado tardío, validez, descartes, último aviso, pendientes);
  - validador;
  - store;
  - carga compartida;
  - controlador (permiso concedido, denegado o inexistente; un envío por aviso);
  - componentes;
  - clic del trabajador (rutas externas o fuera del alcance → Inicio).
- **Build:**
  - Arranque: 388.789 B JS / 127.738 B gzip, +518 B respecto a la historia 67 (enganche en Inicio, clave de dispositivo y la regla de ancho). El presupuesto sigue en verde.
  - CSS de arranque: 196.142 B (+38 B).
  - Precaché: 195 archivos.
- **e2e:**
  - smoke y persistencia: 149/149, con 4 pruebas nuevas de la historia 80, incluido axe en claro y oscuro;
  - dispositivos: 170/170;
  - visual: 320/320 tras aceptar 40 capturas. Solo cambian `/` y `/gks` (10 tamaños × 2 temas), revisadas: el bloque en Beca y la tarjeta a todo el ancho en Inicio.
- **Limitación de las pruebas:** Chromium sin interfaz devuelve `denied` en `Notification.permission` aunque se conceda el permiso. La prueba de envío usa un `Notification` sustituto; el clic real en la notificación se cubre con la prueba del trabajador.

## Mantenimiento: añadir convocatorias cada ciclo

1. Busca las fechas en la sede oficial española (UCM, UAB o Instituto Rey Sejong) y, en su defecto, en topik.go.kr.
2. Añade a `topik-official.sessions` del JSON **y** de `gks-certification-opportunities.ts` (la prueba exige que sean iguales) un objeto como este:

   ```json
   { "id": "topik-111-madrid", "registrationOpens": "2027-02-01", "registrationCloses": "2027-02-10", "testDate": "2027-04-11", "resultsDate": "2027-05-20", "sourceUrl": "https://…", "verifiedAt": "2027-01-20" }
   ```

   Si la sede no da la fecha de resultados, usa la oficial de topik.go.kr para esa convocatoria.
3. Actualiza `updatedAt` y `verifiedAt`. Despliega: los avisos llegan al abrir la app, sin nueva versión.

## Pendiente

- **App cerrada:** avisar con LearnV cerrada necesita Web Push con un servidor que envíe las notificaciones (fase 5, #86).
- **Radar automático:** actualizar el catálogo sin intervención depende de que el radar vuelva a funcionar (#12; hoy falla porque GitHub Actions no puede abrir PR, un ajuste del repositorio).
- **TOPIK en España:** cuando se publiquen las convocatorias de 2027, añadirlas como en la sección anterior.
