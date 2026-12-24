import type { SQLiteDatabase } from 'expo-sqlite';

import { guardarAjuste, obtenerAjuste } from './ajustes';

/** Foto de perfil de una cuenta, guardada en la base de su clínica (viaja en el respaldo). */
export function fotoPerfil(db: SQLiteDatabase, cuentaId: number): Promise<string | null> {
  return obtenerAjuste(db, `perfil_foto_${cuentaId}`);
}

export async function guardarFotoPerfil(db: SQLiteDatabase, cuentaId: number, foto: string | null): Promise<void> {
  if (foto) await guardarAjuste(db, `perfil_foto_${cuentaId}`, foto);
  else await db.runAsync('DELETE FROM ajustes WHERE clave = ?', `perfil_foto_${cuentaId}`);
}
