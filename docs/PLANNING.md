# Plan de desarrollo — TurnoYa

Guía para construir la propuesta **fase por fase**. Complementa a [ROADMAP.md](ROADMAP.md) (qué y cuándo), [PROPUESTA.md](PROPUESTA.md) (qué debe hacer la app) y [BACKLOG.md](BACKLOG.md) (issues).

> Reserva con anticipo y lista de espera que ofrece el hueco cancelado.

La base ya está programada: proyecto Expo, SQLite, lista, alta, detalle y formularios (ver [ESTADO.md](ESTADO.md)). Falta probarla en un teléfono.

## Forma de trabajo

1. **Una fase por rama:** `git checkout -b fase-N-nombre`.
2. **Un issue por tarea** (usá los títulos de abajo) y un milestone por fase.
3. **Commits chicos** con prefijo: `feat:`, `fix:`, `test:`, `docs:`, `chore:`.
4. **Pull request al cerrar la fase** con los criterios de salida marcados.
5. **Primero la lógica pura y sus pruebas** (en `src/lib/`), después la pantalla.
6. **Probá en el teléfono** al terminar cada tarea de pantalla.

### Definición de «terminado»
- [ ] `npx tsc --noEmit` y `npm test` sin errores.
- [ ] Funciona en modo avión todo lo que no dependa de un servidor.
- [ ] Estados vacíos, de carga y de error resueltos, con textos en español.
- [ ] Los datos persisten al reiniciar la app.
- [ ] La regla de negocio tiene prueba o verificación manual anotada.
- [ ] CHANGELOG actualizado.

## Calendario sugerido

| Fase | Nombre | Días | Acumulado | Tareas |
|---|---|---|---|---|
| 1 | Completar la base | 4 | 4 | 7 |
| 2 | Núcleo de la propuesta | 8 | 12 | 15 |
| 3 | Diferenciador | 5 | 17 | 10 |
| 4 | Piloto y lanzamiento | 12 | 29 | 8 |

Total: **29 días**. Si una fase se pasa del doble, recortá alcance dentro de la fase en lugar de saltar a la siguiente.

---

## Fase 1 — Completar la base

**Estimación:** 4 días. **Rama sugerida:** `fase-1-completar-la-base`.

**Objetivo:** Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [ ] **F1-T1** Instalar dependencias (npm install) y abrir la app en Expo Go (1 h)
- [ ] **F1-T2** Probar alta, lista y detalle en modo avión y anotar fallas (2 h)
- [ ] **F1-T3** Revisar que la base se cree y migre sola en una instalación limpia (3 h)
- [ ] **F1-T4** Editar registros reutilizando el formulario, con validación (7 h)
- [ ] **F1-T5** Borrar registros con confirmación y borrado de sus datos relacionados (5 h)
- [ ] **F1-T6** Pruebas de las funciones de edición y borrado (4 h)
- [ ] **F1-T7** Actualizar ESTADO.md y CHANGELOG (2 h)

**Criterio de salida**
- [ ] Creo, edito, borro y consulto en modo avión sin errores.
- [ ] Los datos siguen ahí al reiniciar la app.
- [ ] Definición de «terminado» cumplida.

---

## Fase 2 — Núcleo de la propuesta

**Estimación:** 8 días. **Rama sugerida:** `fase-2-nucleo-de-la-propuesta`.

**Objetivo:** Construir lo que el cliente usa cada semana.

**Historias que se completan:** HU-01 (Agenda por profesional), HU-02 (Registro de anticipo), HU-03 (Recordatorio por WhatsApp).

### HU-01 — Agenda por profesional

**Como** encargado de la agenda **quiero** agenda por profesional **para** ver la carga de cada uno.

- **Datos sugeridos:** `profesionales(nombre), turnos(profesional_id)`
- **Pantalla:** Agenda diaria con selector
- **Caso borde:** El cruce se valida por profesional, no de forma global

**Tareas**
- [ ] **F2-T1** Datos (profesionales(nombre), turnos(profesional_id)) con migración y consultas (5 h)
- [ ] **F2-T2** Reglas en src/lib/ con pruebas, incluido el caso «El cruce se valida por profesional, no de forma global» (6 h)
- [ ] **F2-T3** Pantalla (Agenda diaria con selector) (8.5 h)
- [ ] **F2-T4** Estados vacíos, carga y errores con mensajes en español (2.5 h)
- [ ] **F2-T5** Verificación manual de HU-01 en un teléfono y CHANGELOG (2.5 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando elijo profesional y día, entonces veo sus turnos sin cruces.
- [ ] Caso borde: El cruce se valida por profesional, no de forma global.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-02 — Registro de anticipo

**Como** encargado de la agenda **quiero** registro de anticipo **para** reducir las ausencias.

- **Datos sugeridos:** `anticipos(turno_id, monto, medio)`
- **Pantalla:** Sección de pago en el turno
- **Caso borde:** Al cancelar se registra si se devuelve o se retiene

**Tareas**
- [ ] **F2-T6** Datos (anticipos(turno_id, monto, medio)) con migración y consultas (2.5 h)
- [ ] **F2-T7** Reglas en src/lib/ con pruebas, incluido el caso «Al cancelar se registra si se devuelve o se retiene» (3 h)
- [ ] **F2-T8** Pantalla (Sección de pago en el turno) (4 h)
- [ ] **F2-T9** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F2-T10** Verificación manual de HU-02 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando cargo un anticipo al reservar, entonces el turno muestra anticipo y saldo.
- [ ] Caso borde: Al cancelar se registra si se devuelve o se retiene.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-03 — Recordatorio por WhatsApp

**Como** encargado de la agenda **quiero** recordatorio por WhatsApp **para** confirmar la asistencia.

- **Datos sugeridos:** `plantillas(texto)`
- **Pantalla:** Botón en el turno y lista de mañana
- **Caso borde:** Un turno cancelado no se recuerda

**Tareas**
- [ ] **F2-T11** Datos (plantillas(texto)) con migración y consultas (2.5 h)
- [ ] **F2-T12** Reglas en src/lib/ con pruebas, incluido el caso «Un turno cancelado no se recuerda» (3 h)
- [ ] **F2-T13** Pantalla (Botón en el turno y lista de mañana) (4 h)
- [ ] **F2-T14** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F2-T15** Verificación manual de HU-03 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando toco Recordar, entonces se abre WhatsApp con fecha, hora y servicio.
- [ ] Caso borde: Un turno cancelado no se recuerda.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [ ] HU-01: veo sus turnos sin cruces.
- [ ] HU-02: el turno muestra anticipo y saldo.
- [ ] HU-03: se abre WhatsApp con fecha, hora y servicio.
- [ ] Definición de «terminado» cumplida.

---

## Fase 3 — Diferenciador

**Estimación:** 5 días. **Rama sugerida:** `fase-3-diferenciador`.

**Objetivo:** Construir lo que justifica pagar por la app.

**Historias que se completan:** HU-04 (Lista de espera), HU-05 (Oferta del hueco cancelado).

### HU-04 — Lista de espera

**Como** encargado de la agenda **quiero** lista de espera **para** no perder clientes sin horario.

- **Datos sugeridos:** `espera(cliente_id, servicio_id, desde, hasta)`
- **Pantalla:** Lista de espera
- **Caso borde:** No se duplica el mismo cliente y rango

**Tareas**
- [ ] **F3-T1** Datos (espera(cliente_id, servicio_id, desde, hasta)) con migración y consultas (2.5 h)
- [ ] **F3-T2** Reglas en src/lib/ con pruebas, incluido el caso «No se duplica el mismo cliente y rango» (3 h)
- [ ] **F3-T3** Pantalla (Lista de espera) (4 h)
- [ ] **F3-T4** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F3-T5** Verificación manual de HU-04 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando anoto a alguien con su preferencia, entonces queda en la lista por orden de llegada.
- [ ] Caso borde: No se duplica el mismo cliente y rango.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-05 — Oferta del hueco cancelado

**Como** encargado de la agenda **quiero** oferta del hueco cancelado **para** volver a llenar la agenda.

- **Datos sugeridos:** `ofertas(espera_id, turno_id, estado)`
- **Pantalla:** Candidatos con botón de WhatsApp
- **Caso borde:** Si uno acepta se cierran las otras ofertas

**Tareas**
- [ ] **F3-T6** Datos (ofertas(espera_id, turno_id, estado)) con migración y consultas (3.5 h)
- [ ] **F3-T7** Reglas en src/lib/ con pruebas, incluido el caso «Si uno acepta se cierran las otras ofertas» (4.5 h)
- [ ] **F3-T8** Pantalla (Candidatos con botón de WhatsApp) (6.5 h)
- [ ] **F3-T9** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F3-T10** Verificación manual de HU-05 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando cancelo un turno, entonces veo candidatos de la lista y les escribo.
- [ ] Caso borde: Si uno acepta se cierran las otras ofertas.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [ ] HU-04: queda en la lista por orden de llegada.
- [ ] HU-05: veo candidatos de la lista y les escribo.
- [ ] Definición de «terminado» cumplida.

---

## Fase 4 — Piloto y lanzamiento

**Estimación:** 12 días. **Rama sugerida:** `fase-4-piloto-y-lanzamiento`.

**Objetivo:** Validar con clientes reales y publicar la versión 1.0.0.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [ ] **F4-T1** Preparar datos de ejemplo y guía de uso de una página (4 h)
- [ ] **F4-T2** Respaldo y restauración de la base antes de entregar la app a un cliente (8 h)
- [ ] **F4-T3** Generar el APK (configurar EAS o compilación local) (6 h)
- [ ] **F4-T4** Instalar en 1 a 3 clientes piloto y explicar el uso (8 h)
- [ ] **F4-T5** Seguimiento semanal durante dos semanas y registro de problemas (20 h)
- [ ] **F4-T6** Corregir los errores del piloto (18 h)
- [ ] **F4-T7** Íconos, nombre, textos y capturas para el README (5 h)
- [ ] **F4-T8** Publicar el release v1.0.0 y anotar precio acordado (3 h)

**Criterio de salida**
- [ ] El APK instala y funciona en un teléfono limpio.
- [ ] Al menos un cliente usó la app dos semanas y dijo cuánto pagaría.
- [ ] Definición de «terminado» cumplida.

---

## Lanzamiento (v1.0.0)
- [ ] Revisar todas las historias de [PROPUESTA.md](PROPUESTA.md) y marcar sus criterios.
- [ ] Capturas de pantalla para el README.
- [ ] Revisar textos, íconos y nombre en `app.json`.
- [ ] Probar el APK en un teléfono limpio, sin Expo Go.
- [ ] Publicar el release con el APK.
- [ ] Pasar las ideas pendientes a issues para la versión 1.1.

## Plantilla de issue
```
Título: [F2-T1] <tarea>
Fase: N — <nombre>
Historia: HU-XX
Criterios:
- [ ] ...
Notas técnicas: ...
```

## Cronograma día por día (fases 1 a 3)

Jornadas de 6 horas efectivas. Si un día se atrasa, mové la tarea al siguiente, no la saltees.

### Fase 1 — Completar la base
- **Día 1:** `F1-T1` Instalar dependencias (npm install) y abrir la app en Expo Go (1 h); `F1-T2` Probar alta, lista y detalle en modo avión y anotar fallas (2 h); `F1-T3` Revisar que la base se cree y migre sola en una instalación limpia (3 h).
- **Día 2:** `F1-T4` Editar registros reutilizando el formulario, con validación (6 h).
- **Día 3:** `F1-T4` Editar registros reutilizando el formulario, con validación (1 h); `F1-T5` Borrar registros con confirmación y borrado de sus datos relacionados (5 h).
- **Día 4:** `F1-T6` Pruebas de las funciones de edición y borrado (4 h); `F1-T7` Actualizar ESTADO.md y CHANGELOG (2 h).

### Fase 2 — Núcleo de la propuesta
- **Día 5:** `F2-T1` Agenda por profesional: datos (profesionales(nombre), turnos(profesional_id)) con migración y consultas (5 h); `F2-T2` Agenda por profesional: reglas en src/lib/ con pruebas, incluido el caso «El cruce se valida por profesional, no de forma global» (1 h).
- **Día 6:** `F2-T2` Agenda por profesional: reglas en src/lib/ con pruebas, incluido el caso «El cruce se valida por profesional, no de forma global» (5 h); `F2-T3` Agenda por profesional: pantalla (Agenda diaria con selector) (1 h).
- **Día 7:** `F2-T3` Agenda por profesional: pantalla (Agenda diaria con selector) (6 h).
- **Día 8:** `F2-T3` Agenda por profesional: pantalla (Agenda diaria con selector) (1.5 h); `F2-T4` Agenda por profesional: estados vacíos, carga y errores con mensajes en español (2.5 h); `F2-T5` Agenda por profesional: verificación manual de HU-01 en un teléfono y CHANGELOG (2 h).
- **Día 9:** `F2-T5` Agenda por profesional: verificación manual de HU-01 en un teléfono y CHANGELOG (0.5 h); `F2-T6` Registro de anticipo: datos (anticipos(turno_id, monto, medio)) con migración y consultas (2.5 h); `F2-T7` Registro de anticipo: reglas en src/lib/ con pruebas, incluido el caso «Al cancelar se registra si se devuelve o se retiene» (3 h).
- **Día 10:** `F2-T8` Registro de anticipo: pantalla (Sección de pago en el turno) (4 h); `F2-T9` Registro de anticipo: estados vacíos, carga y errores con mensajes en español (1 h); `F2-T10` Registro de anticipo: verificación manual de HU-02 en un teléfono y CHANGELOG (1 h).
- **Día 11:** `F2-T11` Recordatorio por WhatsApp: datos (plantillas(texto)) con migración y consultas (2.5 h); `F2-T12` Recordatorio por WhatsApp: reglas en src/lib/ con pruebas, incluido el caso «Un turno cancelado no se recuerda» (3 h); `F2-T13` Recordatorio por WhatsApp: pantalla (Botón en el turno y lista de mañana) (0.5 h).
- **Día 12:** `F2-T13` Recordatorio por WhatsApp: pantalla (Botón en el turno y lista de mañana) (3.5 h); `F2-T14` Recordatorio por WhatsApp: estados vacíos, carga y errores con mensajes en español (1 h); `F2-T15` Recordatorio por WhatsApp: verificación manual de HU-03 en un teléfono y CHANGELOG (1 h); `F3-T1` Lista de espera: datos (espera(cliente_id, servicio_id, desde, hasta)) con migración y consultas (0.5 h).

### Fase 3 — Diferenciador
- **Día 13:** `F3-T1` Lista de espera: datos (espera(cliente_id, servicio_id, desde, hasta)) con migración y consultas (2 h); `F3-T2` Lista de espera: reglas en src/lib/ con pruebas, incluido el caso «No se duplica el mismo cliente y rango» (3 h); `F3-T3` Lista de espera: pantalla (Lista de espera) (1 h).
- **Día 14:** `F3-T3` Lista de espera: pantalla (Lista de espera) (3 h); `F3-T4` Lista de espera: estados vacíos, carga y errores con mensajes en español (1 h); `F3-T5` Lista de espera: verificación manual de HU-04 en un teléfono y CHANGELOG (1 h); `F3-T6` Oferta del hueco cancelado: datos (ofertas(espera_id, turno_id, estado)) con migración y consultas (1 h).
- **Día 15:** `F3-T6` Oferta del hueco cancelado: datos (ofertas(espera_id, turno_id, estado)) con migración y consultas (2.5 h); `F3-T7` Oferta del hueco cancelado: reglas en src/lib/ con pruebas, incluido el caso «Si uno acepta se cierran las otras ofertas» (3.5 h).
- **Día 16:** `F3-T7` Oferta del hueco cancelado: reglas en src/lib/ con pruebas, incluido el caso «Si uno acepta se cierran las otras ofertas» (1 h); `F3-T8` Oferta del hueco cancelado: pantalla (Candidatos con botón de WhatsApp) (5 h).
- **Día 17:** `F3-T8` Oferta del hueco cancelado: pantalla (Candidatos con botón de WhatsApp) (1.5 h); `F3-T9` Oferta del hueco cancelado: estados vacíos, carga y errores con mensajes en español (2 h); `F3-T10` Oferta del hueco cancelado: verificación manual de HU-05 en un teléfono y CHANGELOG (2 h).

### Fase 4 — Piloto y lanzamiento
- **Primeros 3 días:** datos de ejemplo, respaldo y APK.
- **Dos semanas de piloto:** instalar, acompañar una vez por semana y anotar problemas.
- **Últimos días:** corregir, preparar capturas y publicar.

## Rutina diaria
1. Releé la tarea del día en [BACKLOG.md](BACKLOG.md) y su historia en [PROPUESTA.md](PROPUESTA.md).
2. Escribí primero la prueba de la lógica, después el código.
3. Probá en el teléfono antes del commit.
4. Cerrá con un commit, el issue marcado y una línea en el CHANGELOG.

## Qué hacer si te trabás
- Más de 2 horas sin avanzar: reducí al caso mínimo y anotá lo que quedó fuera como issue `mejora`.
- Duda de alcance: [PROPUESTA.md](PROPUESTA.md); si no está, no entra en la 1.0.
- Duda de reglas de la versión base: [SPEC.md](SPEC.md).
