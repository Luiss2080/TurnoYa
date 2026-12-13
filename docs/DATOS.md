# Modelo de datos — TurnoYa

Base SQLite local (expo-sqlite). La parte 1 describe **las tablas que ya existen en el código**; la parte 2, los **cambios propuestos** para la propuesta.

## Convenciones
- Claves `id INTEGER PRIMARY KEY AUTOINCREMENT`; referencias `<entidad>_id`.
- Fechas como texto ISO 8601. Importes como `REAL`, redondeados a 2 decimales al calcular.
- Las migraciones van en `src/db/schema.ts`: se agrega una al final y **nunca se edita una publicada**.
- Activar `PRAGMA foreign_keys = ON` y usar transacciones cuando se escriben varias tablas.
- Consultas siempre con parámetros, sin concatenar texto del usuario.

## 1. Tablas actuales

### `clientes`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| nombre | TEXT | Texto |
| telefono | TEXT | Teléfono con código de país para WhatsApp |

### `servicios`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| nombre | TEXT | Texto |
| minutos | INTEGER | Número |
| precio | REAL | Importe en Bs, mayor o igual a 0 |
| activo | INTEGER | Número |

### `turnos`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| cliente_id | INTEGER | Referencia a la tabla relacionada |
| servicio_id | INTEGER | Referencia a la tabla relacionada |
| inicio | TEXT | Fecha en formato ISO 8601 |
| fin | TEXT | Fecha en formato ISO 8601 |
| estado | TEXT | Texto |
| precio | REAL | Importe en Bs, mayor o igual a 0 |

### `horarios`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| dia_semana | TEXT | Texto |
| desde | TEXT | Fecha en formato ISO 8601 |
| hasta | TEXT | Fecha en formato ISO 8601 |

## 2. Cambios propuestos

El SQL es una guía. Antes de aplicarlo, comparalo con las tablas actuales: si un concepto ya existe con otro nombre, reutilizalo en lugar de duplicarlo, y definí las referencias y valores por defecto.

### HU-01 Agenda por profesional

Tabla nueva `profesionales`:

```sql
CREATE TABLE profesionales (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT
);
```

- `nombre`: texto.

Columnas nuevas en `turnos`:

```sql
ALTER TABLE turnos ADD COLUMN profesional_id INTEGER;
```

- `profesional_id`: referencia a la tabla relacionada.

Regla a respetar: El cruce se valida por profesional, no de forma global.

### HU-02 Registro de anticipo

Tabla nueva `anticipos`:

```sql
CREATE TABLE anticipos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  turno_id INTEGER,
  monto REAL,
  medio TEXT
);
```

- `turno_id`: referencia a la tabla relacionada.
- `monto`: importe en bs, mayor o igual a 0.
- `medio`: texto.

Regla a respetar: Al cancelar se registra si se devuelve o se retiene.

### HU-03 Recordatorio por WhatsApp

Tabla nueva `plantillas`:

```sql
CREATE TABLE plantillas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  texto TEXT
);
```

- `texto`: texto.

Regla a respetar: Un turno cancelado no se recuerda.

### HU-04 Lista de espera

Tabla nueva `espera`:

```sql
CREATE TABLE espera (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cliente_id INTEGER,
  servicio_id INTEGER,
  desde TEXT,
  hasta TEXT
);
```

- `cliente_id`: referencia a la tabla relacionada.
- `servicio_id`: referencia a la tabla relacionada.
- `desde`: fecha en formato iso 8601.
- `hasta`: fecha en formato iso 8601.

Regla a respetar: No se duplica el mismo cliente y rango.

### HU-05 Oferta del hueco cancelado

Tabla nueva `ofertas`:

```sql
CREATE TABLE ofertas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  espera_id INTEGER,
  turno_id INTEGER,
  estado TEXT
);
```

- `espera_id`: referencia a la tabla relacionada.
- `turno_id`: referencia a la tabla relacionada.
- `estado`: texto.

Regla a respetar: Si uno acepta se cierran las otras ofertas.

## 3. Integridad y validaciones
- RP-01: El cruce se valida por profesional, no de forma global. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-02: Al cancelar se registra si se devuelve o se retiene. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-03: Un turno cancelado no se recuerda. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-04: No se duplica el mismo cliente y rango. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-05: Si uno acepta se cierran las otras ofertas. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.

## 4. Índices recomendados
- Un índice por cada columna `_id` usada en listados.
- Un índice por las fechas que se filtran.

## 5. Respaldo y privacidad
- Exportar todas las tablas a un archivo con fecha y permitir restaurarlo en una instalación limpia.
- No guardar datos que ninguna pantalla use.
- Borrar un registro borra también sus fotos y archivos.
