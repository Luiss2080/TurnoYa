// Cada elemento es una migración. Para cambiar el esquema, agrega uno nuevo al final.
export const MIGRACIONES: string[] = [
  `CREATE TABLE clientes (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, telefono TEXT);
CREATE TABLE servicios (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, minutos INTEGER NOT NULL, precio REAL NOT NULL DEFAULT 0, activo INTEGER NOT NULL DEFAULT 1);
CREATE TABLE turnos (id INTEGER PRIMARY KEY AUTOINCREMENT, cliente_id INTEGER NOT NULL REFERENCES clientes(id), servicio_id INTEGER NOT NULL REFERENCES servicios(id), inicio TEXT NOT NULL, fin TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'pendiente', precio REAL NOT NULL DEFAULT 0);
CREATE TABLE horarios (id INTEGER PRIMARY KEY AUTOINCREMENT, dia_semana INTEGER NOT NULL, desde TEXT NOT NULL, hasta TEXT NOT NULL);
CREATE TRIGGER turnos_sin_choque BEFORE INSERT ON turnos WHEN NEW.inicio IS NULL OR EXISTS (SELECT 1 FROM turnos WHERE estado <> 'cancelado' AND NEW.inicio < fin AND NEW.fin > inicio) BEGIN SELECT RAISE(ABORT, 'turno ocupado o fecha inválida'); END;`,
];

export const TABLAS = ['clientes', 'servicios', 'turnos', 'horarios'] as const;
