# Roadmap de TurnoYa

> Reserva con anticipo y lista de espera que ofrece el hueco cancelado.

La base ya está programada: proyecto Expo, SQLite, lista, alta, detalle y formularios (ver [ESTADO.md](ESTADO.md)). Falta probarla en un teléfono.

## Resumen
- **Objetivo:** Reserva con anticipo y lista de espera que ofrece el hueco cancelado.
- **Usuario:** Consultorios, salones y estéticas.
- **Duración estimada:** 29 días (40 tareas, ~173.5 horas).
- **Servidor:** no se necesita.

## Línea de tiempo

| Fase | Nombre | Objetivo | Días | Semana acumulada |
|---|---|---|---|---|
| 1 | Completar la base | Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga. | 4 | 1 |
| 2 | Núcleo de la propuesta | Construir lo que el cliente usa cada semana. | 8 | 3 |
| 3 | Diferenciador | Construir lo que justifica pagar por la app. | 5 | 4 |
| 4 | Piloto y lanzamiento | Validar con clientes reales y publicar la versión 1.0.0. | 12 | 6 |

## Hitos

### Hito 1 — Completar la base
**Demo:** Corrijo un registro mal cargado y lo veo actualizado al reabrir la app.

### Hito 2 — Núcleo de la propuesta
**Demo:** Cuando elijo profesional y día, veo sus turnos sin cruces; cuando cargo un anticipo al reservar, el turno muestra anticipo y saldo; cuando toco Recordar, se abre WhatsApp con fecha, hora y servicio.

### Hito 3 — Diferenciador
**Demo:** Cuando anoto a alguien con su preferencia, queda en la lista por orden de llegada; cuando cancelo un turno, veo candidatos de la lista y les escribo.

### Hito 4 — Piloto y lanzamiento
**Demo:** Un cliente real la usa en su trabajo sin ayuda.

## Detalle por fase

### Fase 1 — Completar la base
- **Objetivo:** Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga.
- **Historias:** ninguna.
- **Depende de:** la base programada.
- **Duración:** 4 días, 24 horas.
- **Entregables:**
  - Instalar dependencias (npm install) y abrir la app en Expo Go
  - Probar alta, lista y detalle en modo avión y anotar fallas
  - Revisar que la base se cree y migre sola en una instalación limpia
  - Editar registros reutilizando el formulario, con validación
  - Borrar registros con confirmación y borrado de sus datos relacionados
  - Pruebas de las funciones de edición y borrado
  - Actualizar ESTADO.md y CHANGELOG
- **Criterio de salida:**
  - Creo, edito, borro y consulto en modo avión sin errores.
  - Los datos siguen ahí al reiniciar la app.

### Fase 2 — Núcleo de la propuesta
- **Objetivo:** Construir lo que el cliente usa cada semana.
- **Historias:** HU-01 Agenda por profesional; HU-02 Registro de anticipo; HU-03 Recordatorio por WhatsApp.
- **Depende de:** fase 1.
- **Duración:** 8 días, 47.5 horas.
- **Entregables:**
  - Agenda por profesional: Agenda diaria con selector
  - Registro de anticipo: Sección de pago en el turno
  - Recordatorio por WhatsApp: Botón en el turno y lista de mañana
- **Criterio de salida:**
  - HU-01: veo sus turnos sin cruces.
  - HU-02: el turno muestra anticipo y saldo.
  - HU-03: se abre WhatsApp con fecha, hora y servicio.

### Fase 3 — Diferenciador
- **Objetivo:** Construir lo que justifica pagar por la app.
- **Historias:** HU-04 Lista de espera; HU-05 Oferta del hueco cancelado.
- **Depende de:** fase 2.
- **Duración:** 5 días, 30 horas.
- **Entregables:**
  - Lista de espera: Lista de espera
  - Oferta del hueco cancelado: Candidatos con botón de WhatsApp
- **Criterio de salida:**
  - HU-04: queda en la lista por orden de llegada.
  - HU-05: veo candidatos de la lista y les escribo.

### Fase 4 — Piloto y lanzamiento
- **Objetivo:** Validar con clientes reales y publicar la versión 1.0.0.
- **Historias:** ninguna.
- **Depende de:** fase 3.
- **Duración:** 12 días, 72 horas.
- **Entregables:**
  - Preparar datos de ejemplo y guía de uso de una página
  - Respaldo y restauración de la base antes de entregar la app a un cliente
  - Generar el APK (configurar EAS o compilación local)
  - Instalar en 1 a 3 clientes piloto y explicar el uso
  - Seguimiento semanal durante dos semanas y registro de problemas
  - Corregir los errores del piloto
  - Íconos, nombre, textos y capturas para el README
  - Publicar el release v1.0.0 y anotar precio acordado
- **Criterio de salida:**
  - El APK instala y funciona en un teléfono limpio.
  - Al menos un cliente usó la app dos semanas y dijo cuánto pagaría.

## Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| La función no resuelve un problema real | Entrevistar a 5 clientes antes de la fase 2 |
| El cliente no quiere cargar datos a mano | Medir el tiempo de carga en el piloto y simplificar formularios |
| Se pierden los datos si se daña el teléfono | Respaldo y restauración antes del piloto |
| Un permiso denegado bloquea el uso | Toda función con cámara o ubicación tiene alternativa manual |

## Después de la 1.0
- Versión iOS y publicación en tiendas.
- Sincronización y respaldo en la nube.
- Varios usuarios con permisos.
- Lo que pidan los clientes del piloto y no haya entrado.
