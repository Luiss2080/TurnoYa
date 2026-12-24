import type { SQLiteDatabase } from 'expo-sqlite';

/** Historial de lo que pasó con cada turno y cliente (reservas, cambios, cobros, cancelaciones). */
export interface Actividad {
  id: number;
  turno_id: number | null;
  cliente_id: number | null;
  accion: string;
  detalle: string;
  por: string;
  fecha: string;
  cliente: string | null;
  servicio: string | null;
}

export async function anotar(db: SQLiteDatabase, a: { turnoId: number | null; clienteId: number | null; accion: string; detalle: string; por: string }): Promise<void> {
  await db.runAsync('INSERT INTO actividad (turno_id, cliente_id, accion, detalle, por, fecha) VALUES (?, ?, ?, ?, ?, ?)', a.turnoId, a.clienteId, a.accion, a.detalle, a.por, new Date().toISOString());
}

/** Actividad del negocio o de un cliente, lo más nuevo primero. */
export function listarActividad(db: SQLiteDatabase, clienteId: number | null = null, limite = 300): Promise<Actividad[]> {
  return db.getAllAsync<Actividad>(
    `SELECT a.*, c.nombre AS cliente, s.nombre AS servicio FROM actividad a
     LEFT JOIN clientes c ON c.id = a.cliente_id LEFT JOIN turnos t ON t.id = a.turno_id LEFT JOIN servicios s ON s.id = t.servicio_id
     WHERE (? IS NULL OR a.cliente_id = ?) ORDER BY a.fecha DESC, a.id DESC LIMIT ?`,
    clienteId, clienteId, limite,
  );
}
