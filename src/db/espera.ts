import type { SQLiteDatabase } from 'expo-sqlite';

import { partes } from '../lib/agenda';
import { aceptarOferta, candidatosParaHueco, huecoCerrado, MENSAJE_RP05, ordenLlegada, validarEspera, type Franja } from '../lib/espera';
import { hoyISO } from '../lib/fechas';
import { anotar } from './actividad';
import type { EsperaFila, OfertaFila } from './tipos';
import { crearTurno, obtenerTurno } from './turnos';

const SELECT_ESPERA = `SELECT e.*, c.nombre AS cliente, c.telefono, s.nombre AS servicio, p.nombre AS profesional
FROM espera e JOIN clientes c ON c.id = e.cliente_id JOIN servicios s ON s.id = e.servicio_id LEFT JOIN profesionales p ON p.id = e.profesional_id`;

/** Lista de espera por orden de llegada (HU-04). Con `activas` solo quienes siguen esperando. */
export async function listarEspera(db: SQLiteDatabase, activas = true, clienteId: number | null = null): Promise<EsperaFila[]> {
  const filas = await db.getAllAsync<EsperaFila>(
    `${SELECT_ESPERA} WHERE (? = 0 OR e.estado IN ('esperando', 'ofertado')) AND (? IS NULL OR e.cliente_id = ?)`,
    activas ? 1 : 0, clienteId, clienteId,
  );
  return ordenLlegada(filas);
}

export type NuevaEspera = { clienteId: number; servicioId: number; profesionalId: number | null; desde: string; hasta: string; franja: Franja; nota: string };

/** Anota en la lista (RP-04: no se duplica el mismo cliente y rango; la pantalla ya avisa, aquí se vuelve a revisar). */
export async function anotarEnEspera(db: SQLiteDatabase, e: NuevaEspera, por: string): Promise<number> {
  const existentes = await db.getAllAsync<{ id: number; cliente_id: number; desde: string; hasta: string; estado: string }>(
    'SELECT id, cliente_id, desde, hasta, estado FROM espera WHERE cliente_id = ?', e.clienteId,
  );
  const errores = validarEspera({ clienteId: e.clienteId, servicioId: e.servicioId, desde: e.desde, hasta: e.hasta }, existentes as never, hoyISO());
  const error = Object.values(errores)[0];
  if (error) throw new Error(error);
  let id = 0;
  await db.withTransactionAsync(async () => {
    id = (
      await db.runAsync(
        'INSERT INTO espera (cliente_id, servicio_id, profesional_id, desde, hasta, franja, estado, nota, creado) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        e.clienteId, e.servicioId, e.profesionalId, e.desde, e.hasta, e.franja, 'esperando', e.nota.trim() || null, new Date().toISOString(),
      )
    ).lastInsertRowId;
    await anotar(db, { turnoId: null, clienteId: e.clienteId, accion: 'espera', detalle: `Se anotó en la lista del ${e.desde} al ${e.hasta}`, por });
  });
  return id;
}

export async function retirarDeEspera(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync("UPDATE espera SET estado = 'retirado' WHERE id = ?", id);
}

/** Devuelve a la lista a alguien retirado (deshacer). */
export async function volverAEspera(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync("UPDATE espera SET estado = 'esperando' WHERE id = ?", id);
}

/** Candidatos de la lista para el hueco que dejó un turno cancelado (HU-05). */
export async function candidatosDe(db: SQLiteDatabase, turnoId: number): Promise<EsperaFila[]> {
  const t = await obtenerTurno(db, turnoId);
  if (!t) return [];
  return candidatosParaHueco(t, await listarEspera(db, true));
}

export function ofertasDe(db: SQLiteDatabase, turnoId: number): Promise<OfertaFila[]> {
  return db.getAllAsync<OfertaFila>(
    `SELECT o.*, c.nombre AS cliente, c.telefono, c.id AS cliente_id FROM ofertas o
     JOIN espera e ON e.id = o.espera_id JOIN clientes c ON c.id = e.cliente_id WHERE o.turno_id = ? ORDER BY o.creado, o.id`,
    turnoId,
  );
}

/** Registra que se le escribió a un candidato (una oferta por persona y hueco). */
export async function ofrecerHueco(db: SQLiteDatabase, turnoId: number, esperaId: number): Promise<void> {
  if (huecoCerrado(await ofertasDe(db, turnoId))) throw new Error(MENSAJE_RP05);
  await db.withTransactionAsync(async () => {
    await db.runAsync("INSERT OR IGNORE INTO ofertas (espera_id, turno_id, estado, creado) VALUES (?, ?, 'enviada', ?)", esperaId, turnoId, new Date().toISOString());
    await db.runAsync("UPDATE espera SET estado = 'ofertado' WHERE id = ? AND estado = 'esperando'", esperaId);
  });
}

export async function rechazarOferta(db: SQLiteDatabase, ofertaId: number): Promise<void> {
  const o = await db.getFirstAsync<{ espera_id: number }>("SELECT espera_id FROM ofertas WHERE id = ? AND estado = 'enviada'", ofertaId);
  if (!o) return;
  await db.withTransactionAsync(async () => {
    await db.runAsync("UPDATE ofertas SET estado = 'rechazada' WHERE id = ?", ofertaId);
    await db.runAsync("UPDATE espera SET estado = 'esperando' WHERE id = ? AND estado = 'ofertado'", o.espera_id);
  });
}

/**
 * El candidato acepta: se le reserva el hueco, sale de la lista y las otras ofertas
 * del mismo hueco quedan cerradas (RP-05). Devuelve el id del turno nuevo.
 */
export async function aceptarOfertaHueco(db: SQLiteDatabase, ofertaId: number, por: string): Promise<number> {
  const o = await db.getFirstAsync<{ id: number; turno_id: number; espera_id: number }>('SELECT * FROM ofertas WHERE id = ?', ofertaId);
  if (!o) throw new Error('La oferta ya no existe');
  const ofertas = await ofertasDe(db, o.turno_id);
  const nuevas = aceptarOferta(ofertas, ofertaId);
  const hueco = await obtenerTurno(db, o.turno_id);
  const espera = await db.getFirstAsync<{ cliente_id: number; servicio_id: number }>('SELECT cliente_id, servicio_id FROM espera WHERE id = ?', o.espera_id);
  if (!hueco || !espera || !hueco.profesional_id) throw new Error('El hueco ya no está disponible');
  const { fecha, hora } = partes(hueco.inicio);
  const id = await crearTurno(
    db,
    { clienteId: espera.cliente_id, servicioId: hueco.servicio_id, profesionalId: hueco.profesional_id, fecha, hora, minutos: hueco.minutos, precio: hueco.precio, origen: 'oferta', estado: 'confirmado' },
    por,
  );
  await db.withTransactionAsync(async () => {
    for (const n of nuevas) await db.runAsync('UPDATE ofertas SET estado = ? WHERE id = ?', n.estado, n.id);
    await db.runAsync("UPDATE espera SET estado = 'agendado' WHERE id = ?", o.espera_id);
    // Los demás candidatos con oferta cerrada vuelven a esperar otro hueco.
    for (const n of nuevas.filter((x) => x.estado === 'cerrada')) {
      await db.runAsync("UPDATE espera SET estado = 'esperando' WHERE id = ? AND estado = 'ofertado'", n.espera_id);
    }
  });
  return id;
}
