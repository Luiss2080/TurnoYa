# Especificación de la propuesta — TurnoYa

> Documento vivo. [SPEC.md](SPEC.md) conserva las reglas de la versión base; si algo se contradice, vale lo que dice aquí.

## 1. Resumen
**Propuesta de valor:** Reserva con anticipo y lista de espera que ofrece el hueco cancelado.

**Cliente objetivo:** Consultorios, salones y estéticas. **Usuario principal:** encargado de la agenda.

**Problema (por validar):** hoy no pueden ver la carga de cada uno; ni reducir las ausencias; ni confirmar la asistencia, o lo hacen a mano.

## 2. Alcance
### Incluido
- Agenda por profesional
- Registro de anticipo
- Recordatorio por WhatsApp
- Lista de espera
- Oferta del hueco cancelado

### Fuera de la 1.0
- Facturación fiscal.
- Cobros dentro de la app.
- Publicación en App Store.

## 3. Reglas de negocio
- **RP-01** El cruce se valida por profesional, no de forma global.
- **RP-02** Al cancelar se registra si se devuelve o se retiene.
- **RP-03** Un turno cancelado no se recuerda.
- **RP-04** No se duplica el mismo cliente y rango.
- **RP-05** Si uno acepta se cierran las otras ofertas.

## 4. Historias de usuario y criterios de aceptación

### HU-01 — Agenda por profesional
**Como** encargado de la agenda **quiero** agenda por profesional **para** ver la carga de cada uno.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 4 días.

- [ ] Dado que uso la app, cuando elijo profesional y día, entonces veo sus turnos sin cruces.
- [ ] Caso borde: El cruce se valida por profesional, no de forma global.

### HU-02 — Registro de anticipo
**Como** encargado de la agenda **quiero** registro de anticipo **para** reducir las ausencias.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 2 días.

- [ ] Dado que uso la app, cuando cargo un anticipo al reservar, entonces el turno muestra anticipo y saldo.
- [ ] Caso borde: Al cancelar se registra si se devuelve o se retiene.

### HU-03 — Recordatorio por WhatsApp
**Como** encargado de la agenda **quiero** recordatorio por WhatsApp **para** confirmar la asistencia.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 2 días.

- [ ] Dado que uso la app, cuando toco Recordar, entonces se abre WhatsApp con fecha, hora y servicio.
- [ ] Caso borde: Un turno cancelado no se recuerda.

### HU-04 — Lista de espera
**Como** encargado de la agenda **quiero** lista de espera **para** no perder clientes sin horario.

**Fase:** 3 — Diferenciador. **Estimación:** 2 días.

- [ ] Dado que uso la app, cuando anoto a alguien con su preferencia, entonces queda en la lista por orden de llegada.
- [ ] Caso borde: No se duplica el mismo cliente y rango.

### HU-05 — Oferta del hueco cancelado
**Como** encargado de la agenda **quiero** oferta del hueco cancelado **para** volver a llenar la agenda.

**Fase:** 3 — Diferenciador. **Estimación:** 3 días.

- [ ] Dado que uso la app, cuando cancelo un turno, entonces veo candidatos de la lista y les escribo.
- [ ] Caso borde: Si uno acepta se cierran las otras ofertas.

## 5. Pantallas
| Historia | Pantalla |
|---|---|
| HU-01 | Agenda diaria con selector |
| HU-02 | Sección de pago en el turno |
| HU-03 | Botón en el turno y lista de mañana |
| HU-04 | Lista de espera |
| HU-05 | Candidatos con botón de WhatsApp |

## 6. Datos sugeridos
Se agregan como migraciones nuevas sobre `src/db/schema.ts`; revisá las tablas existentes antes de crear otra con el mismo nombre.

| Historia | Tablas y campos |
|---|---|
| HU-01 | `profesionales(nombre), turnos(profesional_id)` |
| HU-02 | `anticipos(turno_id, monto, medio)` |
| HU-03 | `plantillas(texto)` |
| HU-04 | `espera(cliente_id, servicio_id, desde, hasta)` |
| HU-05 | `ofertas(espera_id, turno_id, estado)` |

## 7. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español y montos en bolivianos.
- Acciones destructivas con confirmación.
- Listas fluidas con al menos 1.000 registros.

## 8. Servidor
Ninguna función planificada lo requiere.

## 9. Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.

## 10. Riesgos
| Riesgo | Mitigación |
|---|---|
| La función no resuelve un problema real | Entrevistar a 5 clientes antes de la fase 2 |
| El cliente no quiere cargar datos a mano | Medir el tiempo de carga en el piloto y simplificar formularios |
| Se pierden los datos si se daña el teléfono | Respaldo y restauración antes del piloto |
| Un permiso denegado bloquea el uso | Toda función con cámara o ubicación tiene alternativa manual |

## 11. Criterios para lanzar
- [ ] Todas las historias aceptadas.
- [ ] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar.
