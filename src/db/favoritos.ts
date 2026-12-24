import type { SQLiteDatabase } from 'expo-sqlite';

/** Profesionales marcados con estrella por una cuenta (cada persona tiene los suyos). */
export async function idsFavoritos(db: SQLiteDatabase, cuentaId: number): Promise<Set<number>> {
  const filas = await db.getAllAsync<{ profesional_id: number }>('SELECT profesional_id FROM favoritos WHERE cuenta_id = ?', cuentaId);
  return new Set(filas.map((f) => f.profesional_id));
}

/** Marca o desmarca; devuelve el estado nuevo. */
export async function alternarFavorito(db: SQLiteDatabase, cuentaId: number, profesionalId: number): Promise<boolean> {
  const ya = await db.getFirstAsync('SELECT 1 AS si FROM favoritos WHERE cuenta_id = ? AND profesional_id = ?', cuentaId, profesionalId);
  if (ya) {
    await db.runAsync('DELETE FROM favoritos WHERE cuenta_id = ? AND profesional_id = ?', cuentaId, profesionalId);
    return false;
  }
  await db.runAsync('INSERT OR IGNORE INTO favoritos (cuenta_id, profesional_id, creado) VALUES (?, ?, ?)', cuentaId, profesionalId, new Date().toISOString());
  return true;
}
