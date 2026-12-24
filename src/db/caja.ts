import type { SQLiteDatabase } from 'expo-sqlite';

import type { MedioPago } from '../lib/pagos';

export interface PagoCaja {
  id: number;
  turno_id: number;
  tipo: 'anticipo' | 'saldo' | 'devolucion';
  monto: number;
  medio: string;
  fecha: string;
  cliente: string;
  servicio: string;
}

export interface MovimientoFila {
  id: number;
  fecha: string;
  tipo: 'ingreso' | 'egreso';
  concepto: string;
  monto: number;
  medio: string;
  creado: string;
}

export interface Cierre {
  fecha: string;
  esperado: number;
  contado: number;
  nota: string | null;
  cerrado: string;
  por: string;
}

/** Límites en UTC (ISO) del día local: los pagos se guardan con `toISOString()`. */
export function limitesDelDia(fecha: string): [string, string] {
  const [a, m, d] = fecha.split('-').map(Number);
  return [new Date(a, m - 1, d, 0, 0, 0, 0).toISOString(), new Date(a, m - 1, d, 23, 59, 59, 999).toISOString()];
}

/** Pagos de turnos de un día (fecha local). */
export function pagosDelDia(db: SQLiteDatabase, fecha: string): Promise<PagoCaja[]> {
  const [desde, hasta] = limitesDelDia(fecha);
  return db.getAllAsync<PagoCaja>(
    `SELECT g.*, c.nombre AS cliente, s.nombre AS servicio FROM pagos g JOIN turnos t ON t.id = g.turno_id
     JOIN clientes c ON c.id = t.cliente_id JOIN servicios s ON s.id = t.servicio_id
     WHERE g.fecha >= ? AND g.fecha <= ? ORDER BY g.fecha DESC`,
    desde, hasta,
  );
}

export function movimientosDelDia(db: SQLiteDatabase, fecha: string): Promise<MovimientoFila[]> {
  return db.getAllAsync<MovimientoFila>('SELECT * FROM movimientos_caja WHERE fecha = ? ORDER BY creado DESC', fecha);
}

export async function agregarMovimiento(db: SQLiteDatabase, m: { fecha: string; tipo: 'ingreso' | 'egreso'; concepto: string; monto: number; medio: MedioPago }): Promise<number> {
  return (await db.runAsync('INSERT INTO movimientos_caja (fecha, tipo, concepto, monto, medio, creado) VALUES (?, ?, ?, ?, ?, ?)', m.fecha, m.tipo, m.concepto.trim(), m.monto, m.medio, new Date().toISOString())).lastInsertRowId;
}

export async function borrarMovimiento(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM movimientos_caja WHERE id = ?', id);
}

export function cierreDe(db: SQLiteDatabase, fecha: string): Promise<Cierre | null> {
  return db.getFirstAsync<Cierre>('SELECT * FROM cierres_caja WHERE fecha = ?', fecha);
}

export async function cerrarCaja(db: SQLiteDatabase, c: Omit<Cierre, 'cerrado'>): Promise<void> {
  await db.runAsync(
    'INSERT INTO cierres_caja (fecha, esperado, contado, nota, cerrado, por) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(fecha) DO UPDATE SET esperado = excluded.esperado, contado = excluded.contado, nota = excluded.nota, cerrado = excluded.cerrado, por = excluded.por',
    c.fecha, c.esperado, c.contado, c.nota?.trim() || null, new Date().toISOString(), c.por,
  );
}

export async function reabrirCaja(db: SQLiteDatabase, fecha: string): Promise<void> {
  await db.runAsync('DELETE FROM cierres_caja WHERE fecha = ?', fecha);
}
