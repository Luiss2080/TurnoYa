# Pantallas — TurnoYa

## Mapa de navegación
```
app/index.tsx  (Lista principal)
├── app/nuevo.tsx  (Alta)
├── app/detalle/[id].tsx  (Detalle)
├── app/agenda-profesional.tsx  (HU-01, propuesta)
├── app/registro-anticipo.tsx  (HU-02, propuesta)
├── app/recordatorio-whatsapp.tsx  (HU-03, propuesta)
├── app/lista-espera.tsx  (HU-04, propuesta)
└── app/oferta-hueco-cancelado.tsx  (HU-05, propuesta)
```
Las rutas marcadas como propuesta son sugeridas; algunas pueden quedar como sección del detalle.

## Elementos comunes
- Encabezado con título y botón volver.
- Botón principal abajo, visible con el teclado cerrado.
- Estado **cargando**, estado **vacío** con la acción para empezar y estado **error** con «Reintentar».
- Confirmación antes de borrar o anular.

## Pantallas ya programadas

### Lista principal — `app/index.tsx`
- **Objetivo:** Ver registros y abrir uno.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Alta — `app/nuevo.tsx`
- **Objetivo:** Cargar un registro nuevo con validación.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Detalle — `app/detalle/[id].tsx`
- **Objetivo:** Ver el registro, sus movimientos y el total.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

## Pantallas de la propuesta

### HU-01 Agenda por profesional — `app/agenda-profesional.tsx`

**Qué muestra:** Agenda diaria con selector.

**Objetivo:** ver la carga de cada uno.

```
┌──────────────────────────────┐
│ ← Agenda por profesional     │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** elijo profesional y día → veo sus turnos sin cruces.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «El cruce se valida por profesional, no de forma global.» |

### HU-02 Registro de anticipo — `app/registro-anticipo.tsx`

**Qué muestra:** Sección de pago en el turno.

**Objetivo:** reducir las ausencias.

```
┌──────────────────────────────┐
│ ← Registro de anticipo       │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** cargo un anticipo al reservar → el turno muestra anticipo y saldo.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Al cancelar se registra si se devuelve o se retiene.» |

### HU-03 Recordatorio por WhatsApp — `app/recordatorio-whatsapp.tsx`

**Qué muestra:** Botón en el turno y lista de mañana.

**Objetivo:** confirmar la asistencia.

```
┌──────────────────────────────┐
│ ← Recordatorio por WhatsApp  │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** toco Recordar → se abre WhatsApp con fecha, hora y servicio.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Un turno cancelado no se recuerda.» |

### HU-04 Lista de espera — `app/lista-espera.tsx`

**Qué muestra:** Lista de espera.

**Objetivo:** no perder clientes sin horario.

```
┌──────────────────────────────┐
│ ← Lista de espera            │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** anoto a alguien con su preferencia → queda en la lista por orden de llegada.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «No se duplica el mismo cliente y rango.» |

### HU-05 Oferta del hueco cancelado — `app/oferta-hueco-cancelado.tsx`

**Qué muestra:** Candidatos con botón de WhatsApp.

**Objetivo:** volver a llenar la agenda.

```
┌──────────────────────────────┐
│ ← Oferta del hueco cancelado │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** cancelo un turno → veo candidatos de la lista y les escribo.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Si uno acepta se cierran las otras ofertas.» |

