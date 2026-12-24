# Especificación — TurnoYa

> Documento vivo. Si una decisión cambia, se actualiza acá primero y después en el código.

## 1. Resumen

**Propuesta de valor:** Reserva con anticipo y lista de espera que ofrece el hueco cancelado.

**Cliente objetivo:** Consultorios, salones y estéticas. **Usuario principal:** encargado de la agenda.

**Problema (por validar con entrevistas):** hoy se resuelve con cuaderno, planillas o mensajes sueltos, y cuesta:
- Ver la carga de cada uno.
- Reducir las ausencias.
- Confirmar la asistencia.
- No perder clientes sin horario.
- Volver a llenar la agenda.

**Métricas de éxito**
- Cargar un registro nuevo en menos de 1 minuto.
- Encontrar un registro existente en menos de 10 segundos.
- Al menos un cliente del piloto acepta pagar después de dos semanas de uso.

## 2. Alcance

### Ya programado
- Lista principal: ver registros y abrir uno.
- Alta: cargar un registro nuevo con validación.
- Detalle: ver el registro, sus movimientos y el total.

### Incluido en la 1.0
- Editar y borrar registros.
- Agenda por profesional.
- Registro de anticipo.
- Recordatorio por WhatsApp.
- Lista de espera.
- Oferta del hueco cancelado.
- Respaldo y restauración de la base.

### Fuera de la 1.0
- Facturación fiscal.
- Cobros o pagos en línea dentro de la app.
- Publicación en App Store.
- Varios negocios en una misma instalación.

## 3. Reglas de negocio

### Generales
- **RB-01** Ningún registro se guarda sin sus campos obligatorios.
- **RB-02** Los montos son números mayores o iguales a cero, en bolivianos.
- **RB-03** Las fechas se guardan en formato ISO y se muestran en formato local.
- **RB-04** Toda acción que borra o anula pide confirmación.
- **RB-05** Los totales y saldos se calculan desde los movimientos; no se escriben a mano.

### De la propuesta
- **RP-01** El cruce se valida por profesional, no de forma global.
- **RP-02** Al cancelar se registra si se devuelve o se retiene.
- **RP-03** Un turno cancelado no se recuerda.
- **RP-04** No se duplica el mismo cliente y rango.
- **RP-05** Si uno acepta se cierran las otras ofertas.

## 4. Historias de usuario y criterios de aceptación

Formato: **Dado** un contexto, **Cuando** el usuario hace algo, **Entonces** pasa algo verificable.

### HU-01 — Agenda por profesional

**Como** encargado de la agenda **quiero** agenda por profesional **para** ver la carga de cada uno.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando elijo profesional y día, entonces veo sus turnos sin cruces.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-01, entonces la app lo impide o lo avisa: «El cruce se valida por profesional, no de forma global».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-02 — Registro de anticipo

**Como** encargado de la agenda **quiero** registro de anticipo **para** reducir las ausencias.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando cargo un anticipo al reservar, entonces el turno muestra anticipo y saldo.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-02, entonces la app lo impide o lo avisa: «Al cancelar se registra si se devuelve o se retiene».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-03 — Recordatorio por WhatsApp

**Como** encargado de la agenda **quiero** recordatorio por WhatsApp **para** confirmar la asistencia.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando toco Recordar, entonces se abre WhatsApp con fecha, hora y servicio.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-03, entonces la app lo impide o lo avisa: «Un turno cancelado no se recuerda».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-04 — Lista de espera

**Como** encargado de la agenda **quiero** lista de espera **para** no perder clientes sin horario.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando anoto a alguien con su preferencia, entonces queda en la lista por orden de llegada.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-04, entonces la app lo impide o lo avisa: «No se duplica el mismo cliente y rango».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-05 — Oferta del hueco cancelado

**Como** encargado de la agenda **quiero** oferta del hueco cancelado **para** volver a llenar la agenda.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando cancelo un turno, entonces veo candidatos de la lista y les escribo.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-05, entonces la app lo impide o lo avisa: «Si uno acepta se cierran las otras ofertas».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

## 5. Pantallas y navegación
- `app/index.tsx` — Lista principal.
- `app/nuevo.tsx` — Alta.
- `app/detalle/[id].tsx` — Detalle.
- HU-01: Agenda diaria con selector.
- HU-02: Sección de pago en el turno.
- HU-03: Botón en el turno y lista de mañana.
- HU-04: Lista de espera.
- HU-05: Candidatos con botón de WhatsApp.

Detalle en [PANTALLAS.md](PANTALLAS.md).

## 6. Modelo de datos
Tablas actuales: `clientes`, `servicios`, `turnos`, `horarios`. Cambios previstos y SQL en [DATOS.md](DATOS.md).

## 7. Casos borde a contemplar
- Base vacía en el primer uso.
- Nombres repetidos, textos muy largos y caracteres especiales.
- Permiso de cámara, ubicación o avisos denegado.
- La app se cierra en medio de un guardado.
- Cambio de fecha o zona horaria del teléfono.
- El cruce se valida por profesional, no de forma global.
- Al cancelar se registra si se devuelve o se retiene.
- Un turno cancelado no se recuerda.
- No se duplica el mismo cliente y rango.
- Si uno acepta se cierran las otras ofertas.

## 8. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español.
- Listas fluidas con 1.000 registros.
- Botones táctiles de al menos 44 puntos y buen contraste.
- Datos personales mínimos y borrables.

### Capacidades que usa
| Módulo | Para qué |
|---|---|
| expo-sqlite | Datos locales |
| expo-notifications | Avisos locales |
| Linking | Abrir WhatsApp con mensaje |

## 9. Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| El problema no es lo bastante importante | Entrevistar antes de construir |
| Cargar datos a mano cansa | Medir el tiempo de carga en el piloto |
| Se pierde o daña el teléfono | Respaldo y restauración |
| Permiso denegado | Alternativa manual en cada función |

## 10. Criterios para lanzar la 1.0.0
- [ ] Todas las historias aceptadas.
- [x] `npx tsc --noEmit` y `npm test` sin errores.
- [ ] APK probado en un teléfono limpio y en modo avión.
- [x] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar.

## 11. Glosario
- **clientes**: tabla con nombre, telefono.
- **servicios**: tabla con nombre, minutos, precio, activo.
- **turnos**: tabla con cliente id, servicio id, inicio, fin, estado, precio.
- **horarios**: tabla con dia semana, desde, hasta.

## 12. Mensajes estándar
| Situación | Mensaje |
|---|---|
| Guardado | Guardado correctamente. |
| Error al guardar | No se pudo guardar. Intentá de nuevo. |
| Campo vacío | Completá este campo. |
| Lista vacía | Todavía no hay registros. |
| Confirmar borrado | ¿Seguro que querés borrarlo? Esta acción no se puede deshacer. |
| RP-01 | El cruce se valida por profesional, no de forma global. |
| RP-02 | Al cancelar se registra si se devuelve o se retiene. |
| RP-03 | Un turno cancelado no se recuerda. |
| RP-04 | No se duplica el mismo cliente y rango. |
| RP-05 | Si uno acepta se cierran las otras ofertas. |

## 13. Trazabilidad
| Historia | Regla | Pantalla | Datos |
|---|---|---|---|
| HU-01 | RP-01 | Agenda diaria con selector | profesionales(nombre), turnos(profesional_id) |
| HU-02 | RP-02 | Sección de pago en el turno | anticipos(turno_id, monto, medio) |
| HU-03 | RP-03 | Botón en el turno y lista de mañana | plantillas(texto) |
| HU-04 | RP-04 | Lista de espera | espera(cliente_id, servicio_id, desde, hasta) |
| HU-05 | RP-05 | Candidatos con botón de WhatsApp | ofertas(espera_id, turno_id, estado) |

## 14. Documentos relacionados
[PROPUESTA.md](PROPUESTA.md) · [PLANNING.md](PLANNING.md) · [ROADMAP.md](ROADMAP.md) · [BACKLOG.md](BACKLOG.md) · [DATOS.md](DATOS.md) · [PANTALLAS.md](PANTALLAS.md) · [PRUEBAS.md](PRUEBAS.md) · [ARQUITECTURA.md](ARQUITECTURA.md)
