import type { SQLiteDatabase } from 'expo-sqlite';

/** Datos crudos para la pantalla de estadísticas (últimos 6 meses). */
export async function datosEstadisticas(db: SQLiteDatabase, desde: string) {
  const [turnos, pagos] = await Promise.all([
    db.getAllAsync<{ inicio: string; estado: string; precio: number; servicio: string; categoria: string; profesional: string; color: string; origen: string }>(
      `SELECT t.inicio, t.estado, t.precio, s.nombre AS servicio, s.categoria, COALESCE(p.nombre, 'Sin asignar') AS profesional, COALESCE(p.color, '#EC4899') AS color, t.origen
       FROM turnos t JOIN servicios s ON s.id = t.servicio_id LEFT JOIN profesionales p ON p.id = t.profesional_id WHERE t.inicio >= ?`,
      `${desde} 00:00`,
    ),
    db.getAllAsync<{ tipo: string; monto: number; fecha: string }>('SELECT tipo, monto, fecha FROM pagos WHERE fecha >= ?', desde),
  ]);
  return { turnos, pagos };
}
