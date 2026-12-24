import type { SQLiteDatabase } from 'expo-sqlite';

import type { EstadoReclamo } from '../lib/reclamos';

export interface Reclamo {
  id: number;
  cuenta_id: number;
  autor: string;
  cliente_id: number | null;
  categoria: string;
  asunto: string;
  detalle: string;
  estado: EstadoReclamo;
  respuesta: string | null;
  creado: string;
  actualizado: string;
}

/** El personal ve todos los reclamos de la clínica; el resto, solo los suyos. */
export function listarReclamos(db: SQLiteDatabase, cuentaId: number | null): Promise<Reclamo[]> {
  return db.getAllAsync<Reclamo>('SELECT * FROM reclamos WHERE (? IS NULL OR cuenta_id = ?) ORDER BY actualizado DESC, id DESC', cuentaId, cuentaId);
}

export function obtenerReclamo(db: SQLiteDatabase, id: number): Promise<Reclamo | null> {
  return db.getFirstAsync<Reclamo>('SELECT * FROM reclamos WHERE id = ?', id);
}

export async function crearReclamo(
  db: SQLiteDatabase,
  r: { cuenta_id: number; autor: string; cliente_id: number | null; categoria: string; asunto: string; detalle: string },
): Promise<number> {
  const ahora = new Date().toISOString();
  return (
    await db.runAsync(
      'INSERT INTO reclamos (cuenta_id, autor, cliente_id, categoria, asunto, detalle, estado, creado, actualizado) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      r.cuenta_id, r.autor, r.cliente_id, r.categoria, r.asunto.trim(), r.detalle.trim(), 'abierto', ahora, ahora,
    )
  ).lastInsertRowId;
}

export async function responderReclamo(db: SQLiteDatabase, id: number, estado: EstadoReclamo, respuesta: string): Promise<void> {
  await db.runAsync('UPDATE reclamos SET estado = ?, respuesta = ?, actualizado = ? WHERE id = ?', estado, respuesta.trim() || null, new Date().toISOString(), id);
}

export async function borrarReclamo(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM reclamos WHERE id = ?', id);
}
