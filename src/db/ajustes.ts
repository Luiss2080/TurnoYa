import type { SQLiteDatabase } from 'expo-sqlite';

import { PLANTILLAS_BASE, type ClavePlantilla } from '../lib/mensajes';

export async function obtenerAjuste(db: SQLiteDatabase, clave: string): Promise<string | null> {
  const f = await db.getFirstAsync<{ valor: string }>('SELECT valor FROM ajustes WHERE clave = ?', clave);
  return f?.valor ?? null;
}

export async function guardarAjuste(db: SQLiteDatabase, clave: string, valor: string): Promise<void> {
  await db.runAsync('INSERT INTO ajustes (clave, valor) VALUES (?, ?) ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor', clave, valor);
}

export type DatosNegocio = { nombre: string; rubro: string; telefono: string; direccion: string; avisos: boolean; anticipoSugerido: number };

export async function datosNegocio(db: SQLiteDatabase, nombrePorDefecto = 'Mi negocio'): Promise<DatosNegocio> {
  const filas = await db.getAllAsync<{ clave: string; valor: string }>("SELECT clave, valor FROM ajustes WHERE clave LIKE 'negocio_%'");
  const m = Object.fromEntries(filas.map((f) => [f.clave, f.valor]));
  return {
    nombre: m.negocio_nombre || nombrePorDefecto,
    rubro: m.negocio_rubro || 'barberia',
    telefono: m.negocio_telefono ?? '',
    direccion: m.negocio_direccion ?? '',
    avisos: m.negocio_avisos !== '0',
    anticipoSugerido: Number(m.negocio_anticipo ?? 30) || 0,
  };
}

export async function guardarDatosNegocio(db: SQLiteDatabase, d: DatosNegocio): Promise<void> {
  await db.withTransactionAsync(async () => {
    await guardarAjuste(db, 'negocio_nombre', d.nombre.trim());
    await guardarAjuste(db, 'negocio_rubro', d.rubro);
    await guardarAjuste(db, 'negocio_telefono', d.telefono.replace(/\D/g, ''));
    await guardarAjuste(db, 'negocio_direccion', d.direccion.trim());
    await guardarAjuste(db, 'negocio_avisos', d.avisos ? '1' : '0');
    await guardarAjuste(db, 'negocio_anticipo', String(d.anticipoSugerido));
  });
}

/** Plantillas de WhatsApp (HU-03): la del negocio o la base si no la cambió. */
export async function plantillas(db: SQLiteDatabase): Promise<Record<ClavePlantilla, string>> {
  const filas = await db.getAllAsync<{ clave: ClavePlantilla; texto: string }>('SELECT clave, texto FROM plantillas');
  const propias = Object.fromEntries(filas.map((f) => [f.clave, f.texto]));
  return { ...PLANTILLAS_BASE, ...propias };
}

export async function guardarPlantilla(db: SQLiteDatabase, clave: ClavePlantilla, texto: string): Promise<void> {
  await db.runAsync('INSERT INTO plantillas (clave, texto) VALUES (?, ?) ON CONFLICT(clave) DO UPDATE SET texto = excluded.texto', clave, texto.trim());
}

export async function restablecerPlantilla(db: SQLiteDatabase, clave: ClavePlantilla): Promise<void> {
  await db.runAsync('DELETE FROM plantillas WHERE clave = ?', clave);
}
