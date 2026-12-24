import type { SQLiteDatabase } from 'expo-sqlite';

/** Una migración es SQL o una función (para pasos que deben revisar antes qué existe). */
export type Migracion = string | ((db: SQLiteDatabase) => Promise<void>);

/** Agrega una columna solo si todavía no está (ALTER TABLE ADD COLUMN no admite IF NOT EXISTS). */
export async function agregarColumna(db: SQLiteDatabase, tabla: string, columna: string, definicion: string): Promise<void> {
  const columnas = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(${tabla})`);
  if (!columnas.some((c) => c.name === columna)) await db.execAsync(`ALTER TABLE ${tabla} ADD COLUMN ${columna} ${definicion}`);
}

/** RP-01: el cruce se valida por profesional (la base también lo impide, no solo la pantalla). */
const CRUCE = (tabla: 'INSERT' | 'UPDATE') => `CREATE TRIGGER IF NOT EXISTS turnos_sin_cruce_${tabla === 'INSERT' ? 'alta' : 'cambio'}
BEFORE ${tabla} ON turnos
WHEN NEW.estado <> 'cancelado' AND EXISTS (
  SELECT 1 FROM turnos t WHERE t.estado <> 'cancelado' AND t.profesional_id IS NEW.profesional_id
  AND t.id IS NOT NEW.id AND NEW.inicio < t.fin AND NEW.fin > t.inicio)
BEGIN SELECT RAISE(ABORT, 'cruce de turnos del profesional'); END;`;

// Cada elemento es una migración. Para cambiar el esquema, AGREGA uno nuevo al final;
// nunca edites uno ya publicado. Desde la 2, todas son idempotentes (se pueden repetir sin error).
export const MIGRACIONES: Migracion[] = [
  `CREATE TABLE clientes (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, telefono TEXT);
CREATE TABLE servicios (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, minutos INTEGER NOT NULL, precio REAL NOT NULL DEFAULT 0, activo INTEGER NOT NULL DEFAULT 1);
CREATE TABLE turnos (id INTEGER PRIMARY KEY AUTOINCREMENT, cliente_id INTEGER NOT NULL REFERENCES clientes(id), servicio_id INTEGER NOT NULL REFERENCES servicios(id), inicio TEXT NOT NULL, fin TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'pendiente', precio REAL NOT NULL DEFAULT 0);
CREATE TABLE horarios (id INTEGER PRIMARY KEY AUTOINCREMENT, dia_semana INTEGER NOT NULL, desde TEXT NOT NULL, hasta TEXT NOT NULL);
CREATE TRIGGER turnos_sin_choque BEFORE INSERT ON turnos WHEN NEW.inicio IS NULL OR EXISTS (SELECT 1 FROM turnos WHERE estado <> 'cancelado' AND NEW.inicio < fin AND NEW.fin > inicio) BEGIN SELECT RAISE(ABORT, 'turno ocupado o fecha inválida'); END;`,
  // 2 (HU-01 a HU-05): profesionales, pagos y caja, plantillas, lista de espera, ofertas, historial y soporte.
  async (db) => {
    // El cruce global de la versión base se reemplaza por el cruce por profesional (RP-01).
    await db.execAsync('DROP TRIGGER IF EXISTS turnos_sin_choque;');
    await db.execAsync(`CREATE TABLE IF NOT EXISTS profesionales (
  id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, especialidad TEXT, telefono TEXT,
  color TEXT NOT NULL DEFAULT '#EC4899', activo INTEGER NOT NULL DEFAULT 1, creado TEXT NOT NULL DEFAULT '');`);
    for (const [c, d] of [
      ['profesional_id', 'INTEGER REFERENCES profesionales(id)'],
      ['nota', 'TEXT'],
      ['motivo_cancelacion', 'TEXT'],
      ['destino_anticipo', 'TEXT'],
      ['recordado', 'TEXT'],
      ['origen', "TEXT NOT NULL DEFAULT 'negocio'"],
      ['aviso_id', 'TEXT'],
      ['creado', "TEXT NOT NULL DEFAULT ''"],
      ['actualizado', "TEXT NOT NULL DEFAULT ''"],
    ]) await agregarColumna(db, 'turnos', c, d);
    await agregarColumna(db, 'horarios', 'profesional_id', 'INTEGER REFERENCES profesionales(id) ON DELETE CASCADE');
    await agregarColumna(db, 'clientes', 'nota', 'TEXT');
    await agregarColumna(db, 'clientes', 'creado', "TEXT NOT NULL DEFAULT ''");
    await agregarColumna(db, 'servicios', 'categoria', "TEXT NOT NULL DEFAULT 'otro'");
    await agregarColumna(db, 'servicios', 'descripcion', 'TEXT');
    await db.execAsync(`${CRUCE('INSERT')}
${CRUCE('UPDATE')}
CREATE TABLE IF NOT EXISTS pagos (
  id INTEGER PRIMARY KEY AUTOINCREMENT, turno_id INTEGER NOT NULL REFERENCES turnos(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL CHECK (tipo IN ('anticipo', 'saldo', 'devolucion')), monto REAL NOT NULL CHECK (monto > 0),
  medio TEXT NOT NULL, fecha TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS movimientos_caja (
  id INTEGER PRIMARY KEY AUTOINCREMENT, fecha TEXT NOT NULL, tipo TEXT NOT NULL CHECK (tipo IN ('ingreso', 'egreso')),
  concepto TEXT NOT NULL, monto REAL NOT NULL CHECK (monto > 0), medio TEXT NOT NULL, creado TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS cierres_caja (
  fecha TEXT PRIMARY KEY, esperado REAL NOT NULL, contado REAL NOT NULL, nota TEXT, cerrado TEXT NOT NULL, por TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS plantillas (id INTEGER PRIMARY KEY AUTOINCREMENT, clave TEXT NOT NULL UNIQUE, texto TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS espera (
  id INTEGER PRIMARY KEY AUTOINCREMENT, cliente_id INTEGER NOT NULL REFERENCES clientes(id) ON DELETE CASCADE,
  servicio_id INTEGER NOT NULL REFERENCES servicios(id), profesional_id INTEGER REFERENCES profesionales(id),
  desde TEXT NOT NULL, hasta TEXT NOT NULL, franja TEXT NOT NULL DEFAULT 'cualquiera',
  estado TEXT NOT NULL DEFAULT 'esperando', nota TEXT, creado TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS ofertas (
  id INTEGER PRIMARY KEY AUTOINCREMENT, espera_id INTEGER NOT NULL REFERENCES espera(id) ON DELETE CASCADE,
  turno_id INTEGER NOT NULL REFERENCES turnos(id) ON DELETE CASCADE, estado TEXT NOT NULL DEFAULT 'enviada', creado TEXT NOT NULL,
  UNIQUE (espera_id, turno_id));
CREATE UNIQUE INDEX IF NOT EXISTS idx_ofertas_una_aceptada ON ofertas(turno_id) WHERE estado = 'aceptada';
CREATE TABLE IF NOT EXISTS actividad (
  id INTEGER PRIMARY KEY AUTOINCREMENT, turno_id INTEGER, cliente_id INTEGER, accion TEXT NOT NULL,
  detalle TEXT NOT NULL, por TEXT NOT NULL, fecha TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS ajustes (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS avisos (
  id INTEGER PRIMARY KEY AUTOINCREMENT, clave TEXT NOT NULL UNIQUE, para TEXT NOT NULL, tipo TEXT NOT NULL,
  titulo TEXT NOT NULL, mensaje TEXT NOT NULL, ruta TEXT, creado TEXT NOT NULL, leido INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS favoritos (
  cuenta_id INTEGER NOT NULL, profesional_id INTEGER NOT NULL REFERENCES profesionales(id) ON DELETE CASCADE,
  creado TEXT NOT NULL, PRIMARY KEY (cuenta_id, profesional_id));
CREATE TABLE IF NOT EXISTS reclamos (
  id INTEGER PRIMARY KEY AUTOINCREMENT, cuenta_id INTEGER NOT NULL, autor TEXT NOT NULL, cliente_id INTEGER,
  categoria TEXT NOT NULL, asunto TEXT NOT NULL, detalle TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'abierto',
  respuesta TEXT, creado TEXT NOT NULL, actualizado TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS idx_turnos_profesional_inicio ON turnos(profesional_id, inicio);
CREATE INDEX IF NOT EXISTS idx_turnos_cliente_id ON turnos(cliente_id);
CREATE INDEX IF NOT EXISTS idx_turnos_servicio_id ON turnos(servicio_id);
CREATE INDEX IF NOT EXISTS idx_turnos_inicio ON turnos(inicio);
CREATE INDEX IF NOT EXISTS idx_pagos_turno_id ON pagos(turno_id);
CREATE INDEX IF NOT EXISTS idx_pagos_fecha ON pagos(fecha);
CREATE INDEX IF NOT EXISTS idx_movimientos_fecha ON movimientos_caja(fecha);
CREATE INDEX IF NOT EXISTS idx_horarios_profesional ON horarios(profesional_id, dia_semana);
CREATE INDEX IF NOT EXISTS idx_espera_cliente ON espera(cliente_id, estado);
CREATE INDEX IF NOT EXISTS idx_ofertas_turno ON ofertas(turno_id);
CREATE INDEX IF NOT EXISTS idx_actividad_cliente ON actividad(cliente_id, fecha);
CREATE INDEX IF NOT EXISTS idx_avisos_para ON avisos(para, leido);
CREATE INDEX IF NOT EXISTS idx_reclamos_cuenta ON reclamos(cuenta_id);`);
  },
];

export const TABLAS = [
  'clientes', 'servicios', 'profesionales', 'horarios', 'turnos', 'pagos', 'movimientos_caja', 'cierres_caja',
  'plantillas', 'espera', 'ofertas', 'actividad', 'ajustes', 'avisos', 'favoritos', 'reclamos',
] as const;
