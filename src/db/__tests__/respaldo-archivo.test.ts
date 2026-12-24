/**
 * @jest-environment node
 *
 * Base SQLite real (node:sqlite): respaldo con archivo (exporta, escribe, lee y restaura idéntico) y las reglas
 * que vigila la propia base: RP-01 (sin cruces por profesional, con disparadores) y RP-05 (una sola oferta aceptada).
 */
/// <reference types="node" />
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import type { SQLiteDatabase } from 'expo-sqlite';

import { leerRespaldo, nombreArchivoRespaldo, TODAS_LAS_TABLAS } from '../../lib/respaldo';
import { sembrarDatosDemo, sembrarReclamosDemo } from '../demo';
import { migrarBaseDeDatos } from '../index';
import { aceptarOfertaHueco, candidatosDe, ofertasDe, ofrecerHueco } from '../espera';
import { exportarBase, restaurarBase } from '../respaldo';
import { cancelarTurno, crearTurno, listarTurnos, reprogramarTurno } from '../turnos';

// La base de cuentas (expo-sqlite nativo) no hace falta aquí.
jest.mock('../cuentas', () => ({ idsCuentasDemo: async () => ({ cliente: null, profesional: null }) }));

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite') as { DatabaseSync: new (ruta: string) => NodeDb };
type NodeDb = {
  exec(sql: string): void;
  prepare(sql: string): { all(...p: unknown[]): unknown[]; get(...p: unknown[]): unknown; run(...p: unknown[]): { lastInsertRowid: number | bigint; changes: number | bigint } };
  close(): void;
};

/** La misma interfaz que usa la app (expo-sqlite), sobre SQLite de Node. */
function base(ruta: string): SQLiteDatabase {
  const d = new DatabaseSync(ruta);
  const params = (p: unknown[]) => (p.length === 1 && Array.isArray(p[0]) ? p[0] : p).map((v) => (v === undefined ? null : v));
  const db = {
    databasePath: ruta,
    execAsync: async (sql: string) => d.exec(sql),
    getAllAsync: async (sql: string, ...p: unknown[]) => d.prepare(sql).all(...params(p)).map((f) => ({ ...(f as object) })),
    getFirstAsync: async (sql: string, ...p: unknown[]) => {
      const f = d.prepare(sql).get(...params(p));
      return f ? { ...(f as object) } : null;
    },
    runAsync: async (sql: string, ...p: unknown[]) => {
      const r = d.prepare(sql).run(...params(p));
      return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) };
    },
    withTransactionAsync: async (f: () => Promise<void>) => {
      d.exec('BEGIN');
      try {
        await f();
        d.exec('COMMIT');
      } catch (e) {
        d.exec('ROLLBACK');
        throw e;
      }
    },
    closeAsync: async () => d.close(),
  };
  return db as unknown as SQLiteDatabase;
}

const sembrada = async (carpeta: string, nombre: string) => {
  const db = base(join(carpeta, nombre));
  await migrarBaseDeDatos(db);
  await sembrarDatosDemo(db);
  return db;
};

describe('base real', () => {
  const carpeta = mkdtempSync(join(tmpdir(), 'turnoya-'));
  afterAll(() => rmSync(carpeta, { recursive: true, force: true }));

  it('exporta a un archivo, lo lee y lo restaura en una base limpia sin perder nada', async () => {
    const origen = await sembrada(carpeta, 'origen.db');
    await sembrarReclamosDemo(origen, { cliente: 3, profesional: 2 });
    const exportado = await exportarBase(origen);
    const archivo = join(carpeta, nombreArchivoRespaldo());
    writeFileSync(archivo, JSON.stringify(exportado), 'utf8');
    const leido = leerRespaldo(readFileSync(archivo, 'utf8'));
    if ('error' in leido) throw new Error(leido.error);

    const destino = base(join(carpeta, 'destino.db'));
    await migrarBaseDeDatos(destino);
    await restaurarBase(destino, leido.respaldo);
    const restaurado = await exportarBase(destino);
    for (const t of TODAS_LAS_TABLAS) expect(restaurado.tablas[t]).toEqual(exportado.tablas[t]);
    expect(restaurado.tablas.clientes).toHaveLength(10);
    expect(restaurado.tablas.reclamos).toHaveLength(4);
    expect(await destino.getAllAsync('PRAGMA foreign_key_check')).toEqual([]);
    await origen.closeAsync();
    await destino.closeAsync();
  });

  it('un archivo dañado no toca los datos actuales', async () => {
    const db = await sembrada(carpeta, 'intacta.db');
    const leido = leerRespaldo('{"app":"TurnoYa","version":1,"tablas":{"clientes":[]}}');
    expect('error' in leido).toBe(true);
    expect(await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM clientes')).toEqual({ n: 10 });
    await db.closeAsync();
  });

  it('RP-01: no deja cruzar dos turnos del mismo profesional, ni siquiera saltando la app', async () => {
    const db = await sembrada(carpeta, 'cruces.db');
    const nuevo = { clienteId: 2, servicioId: 1, profesionalId: 1, fecha: '2030-01-07', hora: '10:00', minutos: 30, precio: 50 };
    await crearTurno(db, nuevo, 'prueba');
    await expect(crearTurno(db, { ...nuevo, hora: '10:15' }, 'prueba')).rejects.toThrow(/se cruza/i);
    // Otro profesional a la misma hora sí puede.
    await expect(crearTurno(db, { ...nuevo, profesionalId: 2, hora: '10:15' }, 'prueba')).resolves.toBeGreaterThan(0);
    // El disparador de la base frena un INSERT directo que se cruza.
    await expect(db.runAsync("INSERT INTO turnos (cliente_id, servicio_id, profesional_id, inicio, fin, estado, precio, creado, actualizado) VALUES (3, 1, 1, '2030-01-07 10:20', '2030-01-07 10:40', 'pendiente', 50, '', '')")).rejects.toThrow();
    await db.closeAsync();
  });

  it('RP-01 al reprogramar y RP-02 al cancelar con anticipo', async () => {
    const db = await sembrada(carpeta, 'cambios.db');
    const a = await crearTurno(db, { clienteId: 2, servicioId: 1, profesionalId: 1, fecha: '2030-01-08', hora: '09:00', minutos: 30, precio: 50, anticipo: { monto: 20, medio: 'qr' } }, 'prueba');
    const b = await crearTurno(db, { clienteId: 3, servicioId: 1, profesionalId: 1, fecha: '2030-01-08', hora: '11:00', minutos: 30, precio: 50 }, 'prueba');
    await expect(reprogramarTurno(db, b, { fecha: '2030-01-08', hora: '09:15', profesionalId: 1 }, 'prueba')).rejects.toThrow(/se cruza/i);
    await expect(cancelarTurno(db, a, { motivo: '', destino: null, medio: 'efectivo' }, 'prueba')).rejects.toThrow();
    await cancelarTurno(db, a, { motivo: 'Se enfermó', destino: 'devuelto', medio: 'efectivo' }, 'prueba');
    const pagos = await db.getAllAsync<{ tipo: string; monto: number }>('SELECT tipo, monto FROM pagos WHERE turno_id = ? ORDER BY id', a);
    expect(pagos).toEqual([{ tipo: 'anticipo', monto: 20 }, { tipo: 'devolucion', monto: 20 }]);
    // El hueco liberado ya se puede ocupar.
    await expect(reprogramarTurno(db, b, { fecha: '2030-01-08', hora: '09:00', profesionalId: 1 }, 'prueba')).resolves.toBeUndefined();
    await db.closeAsync();
  });

  it('RP-05: el hueco de mañana se ofrece a la lista y solo una oferta queda aceptada', async () => {
    const db = await sembrada(carpeta, 'ofertas.db');
    const [hueco] = (await listarTurnos(db, { estados: ['cancelado'] })).filter((t) => t.inicio > new Date().toISOString().slice(0, 10));
    const candidatos = await candidatosDe(db, hueco.id);
    expect(candidatos.length).toBeGreaterThanOrEqual(2);
    for (const c of candidatos) await ofrecerHueco(db, hueco.id, c.id);
    const ofertas = await ofertasDe(db, hueco.id);
    await aceptarOfertaHueco(db, ofertas[0].id, 'prueba');
    await expect(aceptarOfertaHueco(db, ofertas[1].id, 'prueba')).rejects.toThrow();
    const despues = await ofertasDe(db, hueco.id);
    expect(despues.filter((o) => o.estado === 'aceptada')).toHaveLength(1);
    expect(despues.filter((o) => o.estado === 'enviada')).toHaveLength(0);
    await expect(ofrecerHueco(db, hueco.id, candidatos[candidatos.length - 1].id)).rejects.toThrow();
    await db.closeAsync();
  });
});
