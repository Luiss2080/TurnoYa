# Backlog de issues — TurnoYa

> Lista para pasar a GitHub Issues. Se crea de una vez con [crear-issues.sh](crear-issues.sh).

## 1. Milestones

| Milestone | Días | Tareas | Horas |
|---|---|---|---|
| Fase 1 — Completar la base | 4 | 7 | 24 |
| Fase 2 — Núcleo de la propuesta | 8 | 15 | 47.5 |
| Fase 3 — Diferenciador | 5 | 10 | 30 |
| Fase 4 — Piloto y lanzamiento | 12 | 8 | 72 |

Total: **40 tareas**, ~173.5 horas.

## 2. Etiquetas

| Etiqueta | Uso |
|---|---|
| ui | Pantallas y componentes |
| datos | Tablas, consultas y migraciones |
| lógica | Reglas y cálculos |
| pruebas | Pruebas automáticas y manuales |
| integración | Servidor, cámara, PDF, compartir |
| tarea | Otras tareas |
| bug | Errores |
| mejora | Ideas para 1.1 |

## 3. Issues

### Fase 1 — Completar la base

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F1-T1` | Instalar dependencias (npm install) y abrir la app en Expo Go | — | tarea | Alta | 1 |
| `F1-T2` | Probar alta, lista y detalle en modo avión y anotar fallas | — | pruebas | Alta | 2 |
| `F1-T3` | Revisar que la base se cree y migre sola en una instalación limpia | — | datos | Alta | 3 |
| `F1-T4` | Editar registros reutilizando el formulario, con validación | — | ui | Alta | 7 |
| `F1-T5` | Borrar registros con confirmación y borrado de sus datos relacionados | — | datos | Alta | 5 |
| `F1-T6` | Pruebas de las funciones de edición y borrado | — | pruebas | Media | 4 |
| `F1-T7` | Actualizar ESTADO.md y CHANGELOG | — | tarea | Baja | 2 |

### Fase 2 — Núcleo de la propuesta

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F2-T1` | Agenda por profesional: datos (profesionales(nombre), turnos(profesional_id)) con migración y consultas | HU-01 | datos | Alta | 5 |
| `F2-T2` | Agenda por profesional: reglas en src/lib/ con pruebas, incluido el caso «El cruce se valida por profesional, no de forma global» | HU-01 | lógica | Alta | 6 |
| `F2-T3` | Agenda por profesional: pantalla (Agenda diaria con selector) | HU-01 | ui | Alta | 8.5 |
| `F2-T4` | Agenda por profesional: estados vacíos, carga y errores con mensajes en español | HU-01 | ui | Media | 2.5 |
| `F2-T5` | Agenda por profesional: verificación manual de HU-01 en un teléfono y CHANGELOG | HU-01 | pruebas | Media | 2.5 |
| `F2-T6` | Registro de anticipo: datos (anticipos(turno_id, monto, medio)) con migración y consultas | HU-02 | datos | Alta | 2.5 |
| `F2-T7` | Registro de anticipo: reglas en src/lib/ con pruebas, incluido el caso «Al cancelar se registra si se devuelve o se retiene» | HU-02 | lógica | Alta | 3 |
| `F2-T8` | Registro de anticipo: pantalla (Sección de pago en el turno) | HU-02 | ui | Alta | 4 |
| `F2-T9` | Registro de anticipo: estados vacíos, carga y errores con mensajes en español | HU-02 | ui | Media | 1 |
| `F2-T10` | Registro de anticipo: verificación manual de HU-02 en un teléfono y CHANGELOG | HU-02 | pruebas | Media | 1 |
| `F2-T11` | Recordatorio por WhatsApp: datos (plantillas(texto)) con migración y consultas | HU-03 | datos | Alta | 2.5 |
| `F2-T12` | Recordatorio por WhatsApp: reglas en src/lib/ con pruebas, incluido el caso «Un turno cancelado no se recuerda» | HU-03 | lógica | Alta | 3 |
| `F2-T13` | Recordatorio por WhatsApp: pantalla (Botón en el turno y lista de mañana) | HU-03 | ui | Alta | 4 |
| `F2-T14` | Recordatorio por WhatsApp: estados vacíos, carga y errores con mensajes en español | HU-03 | ui | Media | 1 |
| `F2-T15` | Recordatorio por WhatsApp: verificación manual de HU-03 en un teléfono y CHANGELOG | HU-03 | pruebas | Media | 1 |

### Fase 3 — Diferenciador

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F3-T1` | Lista de espera: datos (espera(cliente_id, servicio_id, desde, hasta)) con migración y consultas | HU-04 | datos | Alta | 2.5 |
| `F3-T2` | Lista de espera: reglas en src/lib/ con pruebas, incluido el caso «No se duplica el mismo cliente y rango» | HU-04 | lógica | Alta | 3 |
| `F3-T3` | Lista de espera: pantalla (Lista de espera) | HU-04 | ui | Alta | 4 |
| `F3-T4` | Lista de espera: estados vacíos, carga y errores con mensajes en español | HU-04 | ui | Media | 1 |
| `F3-T5` | Lista de espera: verificación manual de HU-04 en un teléfono y CHANGELOG | HU-04 | pruebas | Media | 1 |
| `F3-T6` | Oferta del hueco cancelado: datos (ofertas(espera_id, turno_id, estado)) con migración y consultas | HU-05 | datos | Alta | 3.5 |
| `F3-T7` | Oferta del hueco cancelado: reglas en src/lib/ con pruebas, incluido el caso «Si uno acepta se cierran las otras ofertas» | HU-05 | lógica | Alta | 4.5 |
| `F3-T8` | Oferta del hueco cancelado: pantalla (Candidatos con botón de WhatsApp) | HU-05 | ui | Alta | 6.5 |
| `F3-T9` | Oferta del hueco cancelado: estados vacíos, carga y errores con mensajes en español | HU-05 | ui | Media | 2 |
| `F3-T10` | Oferta del hueco cancelado: verificación manual de HU-05 en un teléfono y CHANGELOG | HU-05 | pruebas | Media | 2 |

### Fase 4 — Piloto y lanzamiento

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F4-T1` | Preparar datos de ejemplo y guía de uso de una página | — | tarea | Media | 4 |
| `F4-T2` | Respaldo y restauración de la base antes de entregar la app a un cliente | — | datos | Alta | 8 |
| `F4-T3` | Generar el APK (configurar EAS o compilación local) | — | tarea | Alta | 6 |
| `F4-T4` | Instalar en 1 a 3 clientes piloto y explicar el uso | — | tarea | Alta | 8 |
| `F4-T5` | Seguimiento semanal durante dos semanas y registro de problemas | — | pruebas | Alta | 20 |
| `F4-T6` | Corregir los errores del piloto | — | tarea | Alta | 18 |
| `F4-T7` | Íconos, nombre, textos y capturas para el README | — | ui | Media | 5 |
| `F4-T8` | Publicar el release v1.0.0 y anotar precio acordado | — | tarea | Alta | 3 |

## 4. Trazabilidad

| Historia | Función | Tareas |
|---|---|---|
| HU-01 | Agenda por profesional | F2-T1, F2-T2, F2-T3, F2-T4, F2-T5 |
| HU-02 | Registro de anticipo | F2-T6, F2-T7, F2-T8, F2-T9, F2-T10 |
| HU-03 | Recordatorio por WhatsApp | F2-T11, F2-T12, F2-T13, F2-T14, F2-T15 |
| HU-04 | Lista de espera | F3-T1, F3-T2, F3-T3, F3-T4, F3-T5 |
| HU-05 | Oferta del hueco cancelado | F3-T6, F3-T7, F3-T8, F3-T9, F3-T10 |
