# Auditoría — TurnoYa

Revisión de la app completa contra los documentos del repositorio y la fórmula CrucePass (diciembre de 2026).

## Hallazgos y correcciones

| # | Hallazgo | Corrección |
|---|---|---|
| 1 | El disparador original bloqueaba cruces de forma global (todos los profesionales a la vez), contra RP-01. | Migración 2: se quita `turnos_sin_choque` y se crean `turnos_sin_cruce_alta` y `turnos_sin_cruce_cambio`, que comparan solo el mismo `profesional_id` y no cuentan cancelados ni el propio turno. Probado sobre SQLite real. |
| 2 | La base genérica no permitía editar ni borrar, ni elegir clientes y servicios ya cargados. | Formularios de cliente, servicio y profesional con edición y borrado (con confirmación; si tiene historial se desactiva). La reserva elige de lo cargado o crea el cliente al vuelo. |
| 3 | DATOS.md propone una tabla `anticipos`; la caja necesita también cobros y devoluciones. | Se implementa como `pagos(turno_id, tipo, monto, medio, fecha)` con `tipo` = anticipo, saldo o devolución. El anticipo de DATOS.md es `tipo='anticipo'`; los saldos salen siempre de los movimientos (RB-05). |
| 4 | Una oferta aceptada dos veces podía duplicar el hueco. | Índice único parcial `idx_ofertas_una_aceptada` y transacción en `aceptarOfertaHueco`: al aceptar se cierran las demás y vuelven a «esperando» (RP-05). |
| 5 | El recordatorio podía enviarse a un turno cancelado. | `puedeRecordar` y `paraRecordar` excluyen cancelados; `marcarRecordado` lo vuelve a validar; las notificaciones locales tampoco los incluyen (RP-03). |
| 6 | Los mensajes estándar de SPEC usan voseo («Intentá», «Completá»). | Se usan en tú, como pide la guía de estilo: «Inténtalo de nuevo», «Completa este campo», «¿Seguro que quieres borrarlo?». |
| 7 | La caja calculaba el día con fechas UTC. | `limitesDelDia` usa la medianoche local convertida a ISO para pagos y movimientos. |
| 8 | Codex no tenía cupo al momento de generar las 31 imágenes. | Se generaron imágenes provisionales en la paleta rosa (degradados e íconos vectoriales) con las mismas rutas y medidas; los prompts quedan en IMAGENES-CODEX.md para reemplazarlas. |

## Cumplimiento de documentos

| Documento | Requisito | Dónde se cumple | Estado |
|---|---|---|---|
| SPEC / PROPUESTA | HU-01 Agenda por profesional: elijo profesional y día y veo sus turnos sin cruces | `app/(app)/(tabs)/agenda.tsx` (día y semana, chips por profesional), `src/lib/agenda.ts` | Cumple |
| SPEC / PROPUESTA | RP-01 El cruce se valida por profesional | `cruces()`, `revisarCruce()`, disparadores de la migración 2, prueba `respaldo-archivo.test.ts` | Cumple |
| SPEC / PROPUESTA | HU-02 Anticipo al reservar; el turno muestra anticipo y saldo | `turno-nuevo.tsx`, `pago/[id].tsx`, `CuentaTurno` en `turno/[id].tsx` | Cumple |
| SPEC / PROPUESTA | RP-02 Al cancelar se registra si se devuelve o se retiene | `cancelar/[id].tsx`, `validarCancelacion`, devolución en `pagos` | Cumple |
| SPEC / PROPUESTA | HU-03 Recordar abre WhatsApp con fecha, hora y servicio | Botón en `turno/[id].tsx` y lista `recordatorios.tsx`; plantilla editable en `negocio.tsx` | Cumple |
| SPEC / PROPUESTA | RP-03 Un turno cancelado no se recuerda | `puedeRecordar`, `paraRecordar`, `marcarRecordado`, `notificaciones.ts` | Cumple |
| SPEC / PROPUESTA | HU-04 Lista de espera por orden de llegada con preferencia | `espera.tsx`, `espera-nueva.tsx` (rango, franja, profesional) | Cumple |
| SPEC / PROPUESTA | RP-04 No se duplica el mismo cliente y rango | `validarEspera` + revalidación en `anotarEnEspera` | Cumple |
| SPEC / PROPUESTA | HU-05 Al cancelar veo candidatos y les escribo | `cancelar/[id].tsx` lleva a `oferta/[id].tsx` con WhatsApp por candidato | Cumple |
| SPEC / PROPUESTA | RP-05 Si uno acepta se cierran las otras | `aceptarOfertaHueco`, índice único parcial, prueba sobre SQLite | Cumple |
| SPEC §3 | RB-01 obligatorios, RB-02 montos ≥ 0 en Bs, RB-03 fechas ISO, RB-04 confirmar al borrar, RB-05 totales calculados | `validacion.ts`, `pagos.ts`, diálogos de confirmación, `cuentaTurno`/`resumenCaja` | Cumple |
| SPEC §7 | Base vacía, nombres repetidos, textos largos, permiso de avisos denegado | Cuenta «nuevo» con estados vacíos; aviso de teléfono repetido; `maxLength`; avisos opcionales con alternativa en la app | Cumple |
| SPEC §8 | Sin conexión, español, listas de 1.000, botones ≥ 44 pt, datos borrables | SQLite local, `useTanda`, `Pulsa`/chips de 44 px, borrado de cliente en cascada | Cumple |
| SPEC §10 | tsc y pruebas sin errores; respaldo probado | `npx tsc --noEmit`, `npx jest`, prueba de respaldo con archivo real | Cumple |
| SPEC §10 | APK probado en teléfono limpio y piloto | Fuera del alcance de esta entrega | Pendiente |
| DATOS | `profesionales`, `turnos.profesional_id`, `anticipos`, `plantillas`, `espera`, `ofertas` | `src/db/schema.ts` migración 2 (anticipos como `pagos`) | Cumple |
| PANTALLAS | Agenda diaria con selector, sección de pago, botón y lista de mañana, lista de espera, candidatos con WhatsApp; estados cargando, vacío y error | Pantallas citadas; `EsqueletoLista`, `Aviso` con ilustración y «Reintentar» | Cumple |
| PRUEBAS | Unitarias de `src/lib/` y datos con instalación limpia | `agenda.test.ts`, `turnos.test.ts`, `respaldo-archivo.test.ts` (migración en base limpia) | Cumple |
| PRUEBAS | Casos manuales en teléfono y modo avión | Verificado en web; teléfono pendiente | Parcial |
| BACKLOG F1 | Editar y borrar con confirmación; base que migra sola | Formularios, `migrarBaseDeDatos` idempotente | Cumple |
| BACKLOG F2–F3 | Datos, reglas con pruebas, pantallas y estados de HU-01 a HU-05 | Ver filas anteriores | Cumple |
| BACKLOG F4 | Datos de ejemplo, respaldo, íconos y capturas | Demo «Barbería Estilo Norte», `respaldo.tsx`, `assets/`, `docs/screenshots` | Cumple |
| BACKLOG F4 | APK, piloto y release | Requiere teléfono y clientes | Pendiente |
| ROADMAP / PLANNING | Hitos 1 a 3 (demos de cada fase) | Flujos completos en la demo | Cumple |
| ROADMAP / PLANNING | Hito 4 (cliente real dos semanas) | — | Pendiente |
| PLAN / ESTADO | Checklist actualizado | `docs/PLAN.md`, `docs/ESTADO.md` | Cumple |
| Pedido | Servicios, profesionales y horarios disponibles | `servicios.tsx`, `profesionales.tsx` con `EditorHorarios`, `useHorasLibres` | Cumple |
| Pedido | Reserva, cancelación y reprogramación (personal y cliente) | `turno-nuevo.tsx`, `cancelar/[id].tsx`, `reprogramar/[id].tsx`; el cliente cambia lo suyo a futuro | Cumple |
| Pedido | Recordatorios | WhatsApp + notificaciones locales (2 h antes al cliente; resumen 19:00 al personal) | Cumple |
| Pedido | Agenda diaria y semanal | `AgendaDia`, `AgendaSemana` | Cumple |
| Pedido | Historial del cliente | `cliente/[id].tsx`, pestaña «Historial» del cliente, `historial.tsx` | Cumple |
| Pedido | Caja del día | `caja.tsx` con arqueo y cierre | Cumple |
| Fórmula CrucePass | Cabecera con imagen, hoja, radios 24/18/999, degradados, diálogos propios, vacíos ilustrados, animaciones con «reducir movimiento», toast con Deshacer, tema oscuro, sin emojis, tú | Componentes de `src/components/ui` | Cumple |
| Fórmula CrucePass | Imágenes generadas con Codex | Provisionales por falta de cupo de Codex | Parcial |

## Revisión final BRIEF7

Recorrido en la web (puerto 8103) con las cuatro cuentas (encargada, cliente, negocio nuevo y, por permisos, la vista de
profesional), en celular 412×915 y tablet 820×1180, claro y oscuro, contra las capturas de CrucePass.

- **Hallazgo alto (tema oscuro):** la captura «inicio-oscuro» salía en claro porque el tema empezaba fijo en «Claro» y,
  además, en la web el modo «Sistema» no ponía la clase `dark`: las hojas (estilos en línea) se volvían oscuras pero los
  textos con `dark:` seguían oscuros, y nombres, títulos y etiquetas no se leían. Corregido en `src/ui/tema.ts` (en la web,
  «Sistema» sigue a `prefers-color-scheme` y pone o quita la clase) y el tema por defecto pasa a «Sistema».
- **Corregido:** en el login oscuro la marca y el eslogan quedaban claros sobre la ilustración clara; ahora mantienen su
  color oscuro en los dos temas.
- **Capturas:** `docs/capturas/app/login-oscuro.png` e `inicio-oscuro.png` rehechas en oscuro.
- **Visto bien después del arreglo:** las 24 pantallas del menú y de Ajustes en oscuro se leen; estados vacíos ilustrados
  con el negocio nuevo; la vista de cliente (sus turnos, favoritos, historial); tablet con la grilla de accesos y las
  estadísticas en dos columnas; sin errores de consola ni desbordes.
- **Acciones reales probadas:** alta de servicio (aparece en la lista), borrado con confirmación y exportación de turnos a
  CSV (`turnoya-turnos-AAAA-MM-DD.csv`).
- **Resultado:** `tsc --noEmit` sin errores y `npm test` 55 de 55.
