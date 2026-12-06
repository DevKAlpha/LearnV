# QA · Perfil fijo, sin ajustes de app nativa (2026-12-04)

## Petición del responsable

Quitar de Perfil las opciones que de momento no tienen sentido en una aplicación web y volver a los datos de carrera anteriores a las fases. LearnV se orienta, por ahora, a esas carreras.

## Cambios

- **Carrera fija.** Perfil vuelve a mostrar la carrera original del catálogo (`copy.profile.majorValue`):

  | Idioma | Carrera |
  | --- | --- |
  | Español | Negocios Internacionales / Medicina |
  | Inglés | International Business / Medicine |
  | Coreano | 국제경영학 / 의학 |

- **Apartados quitados de Perfil**, con sus componentes borrados:

  | Apartado | Componente | Qué permitía |
  | --- | --- | --- |
  | Perfil de candidato | `ApplicantProfileEditor` | Carrera, vía, fecha de nacimiento con aviso de edad y niveles declarados |
  | Recordatorios y calendario | `RemindersPanel` | Avisos del navegador y archivo `.ics` |
  | Efectos | `EffectsPanel` | Celebraciones, sonido, vibración, tema de temporada y cursor del diario |
  | Copia de seguridad del dispositivo | `DeviceBackupPanel` | Exportar e importar los datos |

- **Avisos diarios:** dejan de programarse (`IdleEnhancements` ya no llama a `useStudyReminder`). Sin su panel, nadie podría apagar un aviso ya activado.
- **Preferencias de efectos:** siguen aplicándose las guardadas, con los valores por defecto para quien nunca las cambió. El sistema manda siempre: con movimiento reducido no hay animaciones.
- **Lógica que se conserva**, por si los apartados vuelven:
  - perfil del candidato, ciclo GKS, copia del dispositivo y calendario;
  - la exportación `.ics` de fechas GKS sigue en la página de la beca (`GksCycleTimeline`).

## Pruebas

- **e2e:**
  - Perfil muestra la carrera fija y ninguno de los cuatro apartados;
  - la prueba de la build sin cuenta ya no busca la copia del dispositivo;
  - se retiran las pruebas de recordatorios y de la casilla del cursor.
- **Vitest:** se retira la prueba del panel de efectos.

## Riesgo conocido

Sin el panel de efectos, quien use un puntero del sistema grande o de color ya no puede desactivar el cursor del diario, que tiene un tamaño fijo de 32 px.

## Revisión 2026-12-05: Home y Perfil más ligeros

### Petición del responsable

Quitar dos contenedores que no aportan y separar el contador del plan de hoy de su primera tarjeta.

### Cambios

- **Perfil:** se quita «Tu semana», el resumen semanal (`WeeklySummaryCard`, componente borrado).
- **Plan de hoy:**
  - se quita «Tu intención · Elegir cuándo y dónde» (`StudyIntention` y su prueba, borrados);
  - el contador «0/3» bajaba a su propia línea y quedaba pegado a la primera tarjeta, a 0 px. Ahora queda a 12 px (`mb-3`) en móvil y en escritorio.
- **Lógica que se conserva:** el modelo `study-plan` (meta e intención) y `useStudyPlan` siguen en el código.

### Pruebas

| Comprobación | Resultado |
| --- | --- |
| e2e del plan | El contador queda al menos a 8 px de la primera tarjeta, y no aparece «Tu intención» |
| e2e de Perfil | No aparece la región «Tu semana»; se retira la prueba del resumen semanal |
| Vitest | 1.634 |
| Lint, arquitectura y build con presupuestos | En verde |
| Smoke | 119/119 |
| Dispositivos | 170/170 |
| Red visual | Cambian solo `/` y `/profile` (40 capturas), revisadas y aceptadas; 320/320 |

## Revisión 2026-12-06: plan de hoy sin texto de racha

- **Petición del responsable:** quitar el texto bajo las tareas del plan.
- **Qué se quita:**
  - «Día mínimo: un ciclo de 5 minutos o 10 tarjetas»;
  - «Racha actual · Protector semanal»;
  - la explicación de qué cuenta para la racha.
- **Qué se conserva:** la racha sigue a la vista en «Tu aprendizaje» y en Perfil. El modelo del día mínimo sigue en el código.
- **Componente:** `DailyPlanCard` deja de recibir `streak` y `shieldUsed`.
- **Prueba e2e:** el plan ya no muestra «Día mínimo:» ni «Racha actual:».
