import type { SQLiteDatabase } from 'expo-sqlite';

import { cruces, finDe, MENSAJE_RP01, momento } from '../lib/agenda';
import { aFecha } from '../lib/fechas';
import type { MedioPago } from '../lib/pagos';
import { puedeRecordar, validarCancelacion, type DestinoAnticipo, type EstadoTurno } from '../lib/turnos';
import { anotar } from './actividad';
import type { PagoFila, Turno } from './tipos';

export const SELECT_TURNO = `SELECT t.*, c.nombre AS cliente, c.telefono, s.nombre AS servicio, s.categoria, s.minutos,
  COALESCE(p.nombre, 'Sin asignar') AS profesional, COALESCE(p.color, '#EC4899') AS color,
  COALESCE((SELECT SUM(CASE WHEN g.tipo = 'devolucion' THEN -g.monto ELSE g.monto END) FROM pagos g WHERE g.turno_id = t.id), 0) AS pagado,
  COALESCE((SELECT SUM(g.monto) FROM pagos g WHERE g.turno_id = t.id AND g.tipo = 'anticipo'), 0) AS anticipo
FROM turnos t JOIN clientes c ON c.id = t.cliente_id JOIN servicios s ON s.id = t.servicio_id LEFT JOIN profesionales p ON p.id = t.profesional_id`;

const ahora = () => new Date().toISOString();

export type FiltroTurnos = { desde?: string; hasta?: string; profesionalId?: number | null; clienteId?: number | null; estados?: EstadoTurno[] };

/** Turnos entre dos fechas (AAAA-MM-DD, inclusive), por profesional o cliente si se pide. */
export function listarTurnos(db: SQLiteDatabase, f: FiltroTurnos = {}): Promise<Turno[]> {
  const donde: string[] = [];
  const args: (string | number)[] = [];
  const agregar = (sql: string, ...valores: (string | number)[]) => {
    donde.push(sql);
    args.push(...valores);
  };
  if (f.desde) agregar('t.inicio >= ?', `${f.desde} 00:00`);
  if (f.hasta) agregar('t.inicio <= ?', `${f.hasta} 23:59`);
  if (f.profesionalId) agregar('t.profesional_id = ?', f.profesionalId);
  if (f.clienteId) agregar('t.cliente_id = ?', f.clienteId);
  if (f.estados?.length) agregar(`t.estado IN (${f.estados.map(() => '?').join(', ')})`, ...f.estados);
  return db.getAllAsync<Turno>(`${SELECT_TURNO} ${donde.length ? `WHERE ${donde.join(' AND ')}` : ''} ORDER BY t.inicio, p.nombre`, ...args);
}

export function obtenerTurno(db: SQLiteDatabase, id: number): Promise<Turno | null> {
  return db.getFirstAsync<Turno>(`${SELECT_TURNO} WHERE t.id = ?`, id);
}

export function pagosDe(db: SQLiteDatabase, turnoId: number): Promise<PagoFila[]> {
  return db.getAllAsync<PagoFila>('SELECT * FROM pagos WHERE turno_id = ? ORDER BY fecha, id', turnoId);
}

/** Turnos ocupados de un profesional en un día (para calcular las horas libres). */
export function ocupadosDelDia(db: SQLiteDatabase, profesionalId: number, fecha: string) {
  return db.getAllAsync<{ id: number; inicio: string; fin: string; profesional_id: number; estado: string; cliente: string }>(
    `SELECT t.id, t.inicio, t.fin, t.profesional_id, t.estado, c.nombre AS cliente FROM turnos t JOIN clientes c ON c.id = t.cliente_id
     WHERE t.profesional_id = ? AND t.inicio < ? AND t.fin > ? AND t.estado <> 'cancelado'`,
    profesionalId, `${fecha} 23:59`, `${fecha} 00:00`,
  );
}

/** RP-01 antes de escribir: lanza el error con quién se cruza. */
async function revisarCruce(db: SQLiteDatabase, t: { id?: number; profesional_id: number; inicio: string; fin: string }) {
  const fecha = t.inicio.slice(0, 10);
  const choques = cruces(t, await ocupadosDelDia(db, t.profesional_id, fecha));
  if (choques.length) throw new Error(`${MENSAJE_RP01} Ese horario se cruza con ${choques[0].cliente}.`);
}

export type NuevoTurno = {
  clienteId: number;
  servicioId: number;
  profesionalId: number;
  fecha: string;
  hora: string;
  minutos: number;
  precio: number;
  nota?: string;
  anticipo?: { monto: number; medio: MedioPago } | null;
  origen?: 'negocio' | 'cliente' | 'oferta';
  estado?: EstadoTurno;
};

/** Reserva el turno (y su anticipo, si lo hay) en una sola transacción (HU-01, HU-02). */
export async function crearTurno(db: SQLiteDatabase, t: NuevoTurno, por: string): Promise<number> {
  const inicio = momento(t.fecha, t.hora);
  const fin = finDe(t.fecha, t.hora, t.minutos);
  await revisarCruce(db, { profesional_id: t.profesionalId, inicio, fin });
  let id = 0;
  await db.withTransactionAsync(async () => {
    const r = await db.runAsync(
      `INSERT INTO turnos (cliente_id, servicio_id, profesional_id, inicio, fin, estado, precio, nota, origen, creado, actualizado)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      t.clienteId, t.servicioId, t.profesionalId, inicio, fin, t.estado ?? 'pendiente', t.precio, t.nota?.trim() || null, t.origen ?? 'negocio', ahora(), ahora(),
    );
    id = r.lastInsertRowId;
    if (t.anticipo && t.anticipo.monto > 0) {
      await db.runAsync("INSERT INTO pagos (turno_id, tipo, monto, medio, fecha) VALUES (?, 'anticipo', ?, ?, ?)", id, t.anticipo.monto, t.anticipo.medio, ahora());
    }
    await anotar(db, { turnoId: id, clienteId: t.clienteId, accion: 'reserva', detalle: `Reservó para el ${t.fecha} a las ${t.hora}`, por });
  });
  return id;
}

/** Cambia día, hora o profesional de un turno abierto (vuelve a validar el cruce, RP-01). */
export async function reprogramarTurno(db: SQLiteDatabase, id: number, d: { fecha: string; hora: string; profesionalId: number }, por: string): Promise<void> {
  const t = await obtenerTurno(db, id);
  if (!t) throw new Error('El turno ya no existe');
  if (t.estado !== 'pendiente' && t.estado !== 'confirmado') throw new Error('Solo se reprograma un turno abierto');
  const inicio = momento(d.fecha, d.hora);
  const fin = finDe(d.fecha, d.hora, t.minutos);
  await revisarCruce(db, { id, profesional_id: d.profesionalId, inicio, fin });
  await db.withTransactionAsync(async () => {
    await db.runAsync("UPDATE turnos SET inicio = ?, fin = ?, profesional_id = ?, estado = 'pendiente', recordado = NULL, actualizado = ? WHERE id = ?", inicio, fin, d.profesionalId, ahora(), id);
    await anotar(db, { turnoId: id, clienteId: t.cliente_id, accion: 'reprogramacion', detalle: `De ${t.inicio} a ${inicio}`, por });
  });
}

/** Cancela y registra qué pasa con el anticipo (RP-02); si se devuelve, queda la devolución en la caja. */
export async function cancelarTurno(db: SQLiteDatabase, id: number, d: { motivo: string; destino: DestinoAnticipo | null; medio?: MedioPago }, por: string): Promise<void> {
  const t = await obtenerTurno(db, id);
  if (!t) throw new Error('El turno ya no existe');
  const errores = validarCancelacion({ anticipo: t.anticipo, destino: d.destino, motivo: d.motivo });
  if (errores.destino || errores.motivo) throw new Error(errores.destino ?? errores.motivo);
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      "UPDATE turnos SET estado = 'cancelado', motivo_cancelacion = ?, destino_anticipo = ?, actualizado = ? WHERE id = ?",
      d.motivo.trim() || null, t.anticipo > 0 ? d.destino : null, ahora(), id,
    );
    if (t.anticipo > 0 && d.destino === 'devuelto') {
      await db.runAsync("INSERT INTO pagos (turno_id, tipo, monto, medio, fecha) VALUES (?, 'devolucion', ?, ?, ?)", id, t.anticipo, d.medio ?? 'efectivo', ahora());
    }
    const extra = t.anticipo > 0 ? ` · anticipo ${d.destino === 'devuelto' ? 'devuelto' : 'retenido'}` : '';
    await anotar(db, { turnoId: id, clienteId: t.cliente_id, accion: 'cancelacion', detalle: `${d.motivo.trim() || 'Sin motivo'}${extra}`, por });
  });
}

export async function cambiarEstado(db: SQLiteDatabase, id: number, estado: EstadoTurno, por: string): Promise<void> {
  const t = await obtenerTurno(db, id);
  if (!t) throw new Error('El turno ya no existe');
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE turnos SET estado = ?, actualizado = ? WHERE id = ?', estado, ahora(), id);
    await anotar(db, { turnoId: id, clienteId: t.cliente_id, accion: estado, detalle: `Turno del ${t.inicio}`, por });
  });
}

/** Cobra el saldo (o una parte) del turno. */
export async function registrarPago(db: SQLiteDatabase, id: number, p: { tipo: 'anticipo' | 'saldo'; monto: number; medio: MedioPago }, por: string): Promise<void> {
  const t = await obtenerTurno(db, id);
  if (!t) throw new Error('El turno ya no existe');
  if (t.estado === 'cancelado') throw new Error('Un turno cancelado no se cobra');
  await db.withTransactionAsync(async () => {
    await db.runAsync('INSERT INTO pagos (turno_id, tipo, monto, medio, fecha) VALUES (?, ?, ?, ?, ?)', id, p.tipo, p.monto, p.medio, ahora());
    await anotar(db, { turnoId: id, clienteId: t.cliente_id, accion: 'pago', detalle: `${p.tipo === 'anticipo' ? 'Anticipo' : 'Cobro'} de Bs ${p.monto}`, por });
  });
}

/** Marca el turno como recordado (RP-03: nunca uno cancelado o pasado). */
export async function marcarRecordado(db: SQLiteDatabase, id: number, ahoraMomento: string, por: string): Promise<void> {
  const t = await obtenerTurno(db, id);
  if (!t) throw new Error('El turno ya no existe');
  const ok = puedeRecordar(t, ahoraMomento);
  if (!ok.ok) throw new Error(ok.error);
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE turnos SET recordado = ? WHERE id = ?', ahora(), id);
    await anotar(db, { turnoId: id, clienteId: t.cliente_id, accion: 'recordatorio', detalle: 'Recordatorio por WhatsApp', por });
  });
}

/** Borra un turno con sus pagos y ofertas (RB-04: la pantalla pide confirmación antes). */
export async function borrarTurno(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM turnos WHERE id = ?', id);
}

/** Días con turnos en un mes (para marcar el calendario). */
export async function diasConTurnos(db: SQLiteDatabase, desde: string, hasta: string, profesionalId: number | null): Promise<Map<string, number>> {
  const filas = await db.getAllAsync<{ dia: string; n: number }>(
    `SELECT substr(inicio, 1, 10) AS dia, COUNT(*) AS n FROM turnos WHERE estado <> 'cancelado' AND inicio >= ? AND inicio <= ? AND (? IS NULL OR profesional_id = ?) GROUP BY dia`,
    `${desde} 00:00`, `${hasta} 23:59`, profesionalId, profesionalId,
  );
  return new Map(filas.map((f) => [f.dia, f.n]));
}

/** Día de la semana de un turno (para filtrar horarios). */
export const diaDelTurno = (inicio: string) => aFecha(inicio.slice(0, 10)).getDay();
