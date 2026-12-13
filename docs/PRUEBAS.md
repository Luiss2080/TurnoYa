# Plan de pruebas — TurnoYa

## Estrategia
| Nivel | Qué cubre | Cómo |
|---|---|---|
| Unitarias | Reglas y cálculos de `src/lib/` | `npm test` |
| Tipos | Todo el proyecto | `npx tsc --noEmit` |
| Datos | Migraciones y consultas | Instalación limpia y actualización sobre datos existentes |
| Manuales | Flujos en teléfono | Casos de abajo |
| Piloto | Uso real | Dos semanas con clientes |

Las pruebas unitarias actuales cubren la validación de formularios. Cada regla nueva suma la suya.

## Casos de la base
| ID | Pasos | Resultado esperado |
|---|---|---|
| CB-01 | Instalar y abrir por primera vez | Se crea la base y se ve la lista vacía |
| CB-02 | Guardar con un campo obligatorio vacío | Avisa qué falta y no guarda |
| CB-03 | Crear un registro y reiniciar la app | El registro sigue |
| CB-04 | Repetir CB-03 en modo avión | Funciona igual |
| CB-05 | Abrir el detalle y agregar un movimiento | El total se actualiza |

## Casos de la propuesta

### HU-01 Agenda por profesional

**Pruebas unitarias sugeridas**
- Caso correcto: veo sus turnos sin cruces.
- Caso borde: El cruce se valida por profesional, no de forma global.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-01a | Con datos cargados, elijo profesional y día | Veo sus turnos sin cruces |
| CP-01b | Forzar el caso borde | El cruce se valida por profesional, no de forma global |
| CP-01c | Cerrar y abrir la app después de CP-01a | El resultado se conserva |
| CP-01d | Repetir en modo avión | Funciona igual |

### HU-02 Registro de anticipo

**Pruebas unitarias sugeridas**
- Caso correcto: el turno muestra anticipo y saldo.
- Caso borde: Al cancelar se registra si se devuelve o se retiene.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-02a | Con datos cargados, cargo un anticipo al reservar | El turno muestra anticipo y saldo |
| CP-02b | Forzar el caso borde | Al cancelar se registra si se devuelve o se retiene |
| CP-02c | Cerrar y abrir la app después de CP-02a | El resultado se conserva |
| CP-02d | Repetir en modo avión | Funciona igual |

### HU-03 Recordatorio por WhatsApp

**Pruebas unitarias sugeridas**
- Caso correcto: se abre WhatsApp con fecha, hora y servicio.
- Caso borde: Un turno cancelado no se recuerda.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-03a | Con datos cargados, toco Recordar | Se abre WhatsApp con fecha, hora y servicio |
| CP-03b | Forzar el caso borde | Un turno cancelado no se recuerda |
| CP-03c | Cerrar y abrir la app después de CP-03a | El resultado se conserva |
| CP-03d | Repetir en modo avión | Funciona igual |

### HU-04 Lista de espera

**Pruebas unitarias sugeridas**
- Caso correcto: queda en la lista por orden de llegada.
- Caso borde: No se duplica el mismo cliente y rango.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-04a | Con datos cargados, anoto a alguien con su preferencia | Queda en la lista por orden de llegada |
| CP-04b | Forzar el caso borde | No se duplica el mismo cliente y rango |
| CP-04c | Cerrar y abrir la app después de CP-04a | El resultado se conserva |
| CP-04d | Repetir en modo avión | Funciona igual |

### HU-05 Oferta del hueco cancelado

**Pruebas unitarias sugeridas**
- Caso correcto: veo candidatos de la lista y les escribo.
- Caso borde: Si uno acepta se cierran las otras ofertas.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-05a | Con datos cargados, cancelo un turno | Veo candidatos de la lista y les escribo |
| CP-05b | Forzar el caso borde | Si uno acepta se cierran las otras ofertas |
| CP-05c | Cerrar y abrir la app después de CP-05a | El resultado se conserva |
| CP-05d | Repetir en modo avión | Funciona igual |

## Permisos y errores
- [ ] Denegar cada permiso y comprobar que hay alternativa o explicación.
- [ ] Llenar 1.000 registros y revisar que las listas sigan fluidas.
- [ ] Actualizar desde la versión anterior sin perder datos.

## Lista antes de publicar
- [ ] Todos los casos en verde en un teléfono Android real.
- [ ] Respaldo y restauración probados.
- [ ] Textos revisados.

## Registro de ejecución
| Fecha | Versión | Teléfono | Casos fallidos | Notas |
|---|---|---|---|---|
| | | | | |
