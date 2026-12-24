import type { SQLiteDatabase } from 'expo-sqlite';

import { idsCuentasDemo } from './cuentas';
import { BASE_DEMO_CON_DATOS, sembrarDatosDemo, sembrarReclamosDemo } from './demo';
import { MIGRACIONES } from './schema';

/** Migraciones en curso por archivo: si se pide dos veces a la vez, la segunda espera a la primera. */
const enCurso = new Map<string, Promise<void>>();

async function migrar(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  const fila = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const actual = fila?.user_version ?? 0;

  for (let i = actual; i < MIGRACIONES.length; i++) {
    const paso = MIGRACIONES[i];
    await db.withTransactionAsync(async () => {
      // Se vuelve a leer dentro de la transacción: otra pestaña o pantalla pudo aplicarla recién.
      const ya = (await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version'))?.user_version ?? 0;
      if (ya > i) return;
      if (typeof paso === 'string') await db.execAsync(paso);
      else await paso(db);
      await db.execAsync(`PRAGMA user_version = ${i + 1}`);
    });
  }

  // Datos de demostración solo en la base del negocio demo y solo en desarrollo.
  if (__DEV__ && db.databasePath?.endsWith(BASE_DEMO_CON_DATOS)) {
    await sembrarDatosDemo(db);
    await sembrarReclamosDemo(db, await idsCuentasDemo().catch(() => ({ cliente: null, profesional: null })));
  }
}

/** Crea o actualiza la base local según el número de versión guardado en el archivo. Nunca corre dos veces en paralelo. */
export function migrarBaseDeDatos(db: SQLiteDatabase): Promise<void> {
  const clave = db.databasePath ?? 'base';
  const previa = enCurso.get(clave) ?? Promise.resolve();
  const siguiente = previa.catch(() => undefined).then(() => migrar(db));
  enCurso.set(clave, siguiente);
  siguiente.finally(() => {
    if (enCurso.get(clave) === siguiente) enCurso.delete(clave);
  }).catch(() => undefined);
  return siguiente;
}
