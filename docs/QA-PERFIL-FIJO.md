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
