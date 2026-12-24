import type { SQLiteDatabase } from 'expo-sqlite';

import { armarRespaldo, TODAS_LAS_TABLAS, type Fila, type Respaldo, type TablaRespaldo } from '../lib/respaldo';

const COLUMNAS_VALIDAS = /^[a-z_]+$/;

export async function exportarBase(db: SQLiteDatabase): Promise<Respaldo> {
  const tablas = {} as Record<TablaRespaldo, Fila[]>;
  for (const t of TODAS_LAS_TABLAS) tablas[t] = await db.getAllAsync<Fila>(`SELECT * FROM ${t}`);
  return armarRespaldo(tablas);
}

/** Reemplaza todos los datos de la clínica por los del respaldo, en una sola transacción. */
export async function restaurarBase(db: SQLiteDatabase, r: Respaldo): Promise<void> {
  await db.withTransactionAsync(async () => {
    for (const t of [...TODAS_LAS_TABLAS].reverse()) await db.runAsync(`DELETE FROM ${t}`);
    for (const t of TODAS_LAS_TABLAS) {
      const columnas = (await db.getAllAsync<{ name: string }>(`PRAGMA table_info(${t})`)).map((c) => c.name);
      for (const fila of r.tablas[t] ?? []) {
        const claves = Object.keys(fila).filter((k) => COLUMNAS_VALIDAS.test(k) && columnas.includes(k));
        if (claves.length === 0) continue;
        await db.runAsync(
          `INSERT INTO ${t} (${claves.join(', ')}) VALUES (${claves.map(() => '?').join(', ')})`,
          claves.map((k) => fila[k] ?? null),
        );
      }
    }
  });
}
