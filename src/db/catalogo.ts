import type { SQLiteDatabase } from 'expo-sqlite';

import { tramosSeCruzan, type Tramo } from '../lib/agenda';
import type { Cliente, ClienteLista, Horario, Profesional, Servicio } from './tipos';

const ahora = () => new Date().toISOString();

/* ---------- Clientes ---------- */

export function listarClientes(db: SQLiteDatabase): Promise<ClienteLista[]> {
  return db.getAllAsync<ClienteLista>(
    `SELECT c.*, COUNT(t.id) AS turnos, MAX(t.inicio) AS ultimo, SUM(CASE WHEN t.estado = 'ausente' THEN 1 ELSE 0 END) AS ausencias
     FROM clientes c LEFT JOIN turnos t ON t.cliente_id = c.id GROUP BY c.id ORDER BY c.nombre COLLATE NOCASE`,
  );
}

export function obtenerCliente(db: SQLiteDatabase, id: number): Promise<Cliente | null> {
  return db.getFirstAsync<Cliente>('SELECT * FROM clientes WHERE id = ?', id);
}

export async function guardarCliente(db: SQLiteDatabase, c: { id?: number; nombre: string; telefono: string; nota: string }): Promise<number> {
  const tel = c.telefono.replace(/\D/g, '') || null;
  if (c.id) {
    await db.runAsync('UPDATE clientes SET nombre = ?, telefono = ?, nota = ? WHERE id = ?', c.nombre.trim(), tel, c.nota.trim() || null, c.id);
    return c.id;
  }
  return (await db.runAsync('INSERT INTO clientes (nombre, telefono, nota, creado) VALUES (?, ?, ?, ?)', c.nombre.trim(), tel, c.nota.trim() || null, ahora())).lastInsertRowId;
}

/** ¿Hay otro cliente con el mismo teléfono? (para avisar antes de duplicar). */
export async function clienteConTelefono(db: SQLiteDatabase, telefono: string, exceptoId?: number): Promise<Cliente | null> {
  const t = telefono.replace(/\D/g, '');
  if (!t) return null;
  return db.getFirstAsync<Cliente>('SELECT * FROM clientes WHERE telefono = ? AND id <> ?', t, exceptoId ?? 0);
}

/** Borra el cliente con sus turnos, pagos, lugar en la lista de espera e historial (datos personales borrables). */
export async function borrarCliente(db: SQLiteDatabase, id: number): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM actividad WHERE cliente_id = ?', id);
    await db.runAsync('DELETE FROM turnos WHERE cliente_id = ?', id);
    await db.runAsync('DELETE FROM espera WHERE cliente_id = ?', id);
    await db.runAsync('DELETE FROM clientes WHERE id = ?', id);
  });
}

/* ---------- Servicios ---------- */

export function listarServicios(db: SQLiteDatabase, soloActivos = false): Promise<Servicio[]> {
  return db.getAllAsync<Servicio>(`SELECT * FROM servicios ${soloActivos ? 'WHERE activo = 1' : ''} ORDER BY activo DESC, categoria, nombre COLLATE NOCASE`);
}

export function obtenerServicio(db: SQLiteDatabase, id: number): Promise<Servicio | null> {
  return db.getFirstAsync<Servicio>('SELECT * FROM servicios WHERE id = ?', id);
}

export async function guardarServicio(db: SQLiteDatabase, s: Omit<Servicio, 'id'> & { id?: number }): Promise<number> {
  const args = [s.nombre.trim(), s.categoria, s.minutos, s.precio, s.activo, s.descripcion?.trim() || null] as const;
  if (s.id) {
    await db.runAsync('UPDATE servicios SET nombre = ?, categoria = ?, minutos = ?, precio = ?, activo = ?, descripcion = ? WHERE id = ?', ...args, s.id);
    return s.id;
  }
  return (await db.runAsync('INSERT INTO servicios (nombre, categoria, minutos, precio, activo, descripcion) VALUES (?, ?, ?, ?, ?, ?)', ...args)).lastInsertRowId;
}

/** Un servicio con turnos no se borra (perdería el historial): se desactiva. Devuelve lo que se hizo. */
export async function borrarServicio(db: SQLiteDatabase, id: number): Promise<'borrado' | 'desactivado'> {
  const usado = await db.getFirstAsync('SELECT 1 AS si FROM turnos WHERE servicio_id = ? UNION SELECT 1 FROM espera WHERE servicio_id = ? LIMIT 1', id, id);
  if (usado) {
    await db.runAsync('UPDATE servicios SET activo = 0 WHERE id = ?', id);
    return 'desactivado';
  }
  await db.runAsync('DELETE FROM servicios WHERE id = ?', id);
  return 'borrado';
}

/* ---------- Profesionales y horarios ---------- */

export function listarProfesionales(db: SQLiteDatabase, soloActivos = false): Promise<Profesional[]> {
  return db.getAllAsync<Profesional>(`SELECT * FROM profesionales ${soloActivos ? 'WHERE activo = 1' : ''} ORDER BY activo DESC, nombre COLLATE NOCASE`);
}

export function obtenerProfesional(db: SQLiteDatabase, id: number): Promise<Profesional | null> {
  return db.getFirstAsync<Profesional>('SELECT * FROM profesionales WHERE id = ?', id);
}

export function horariosDe(db: SQLiteDatabase, profesionalId: number): Promise<Horario[]> {
  return db.getAllAsync<Horario>('SELECT * FROM horarios WHERE profesional_id = ? ORDER BY dia_semana, desde', profesionalId);
}

export function todosLosHorarios(db: SQLiteDatabase): Promise<Horario[]> {
  return db.getAllAsync<Horario>('SELECT * FROM horarios WHERE profesional_id IS NOT NULL ORDER BY profesional_id, dia_semana, desde');
}

/** Tramos de atención de un profesional en un día de la semana. */
export function tramosDelDia(horarios: Horario[], profesionalId: number, dia: number): Tramo[] {
  return horarios.filter((h) => h.profesional_id === profesionalId && h.dia_semana === dia).map((h) => ({ desde: h.desde, hasta: h.hasta }));
}

export async function guardarProfesional(
  db: SQLiteDatabase,
  p: { id?: number; nombre: string; especialidad: string; telefono: string; color: string; activo: number },
  horarios: (Tramo & { dia: number })[],
): Promise<number> {
  if (tramosSeCruzan(horarios)) throw new Error('Hay horarios del mismo día que se pisan');
  let id = p.id ?? 0;
  await db.withTransactionAsync(async () => {
    const args = [p.nombre.trim(), p.especialidad.trim() || null, p.telefono.replace(/\D/g, '') || null, p.color, p.activo] as const;
    if (id) await db.runAsync('UPDATE profesionales SET nombre = ?, especialidad = ?, telefono = ?, color = ?, activo = ? WHERE id = ?', ...args, id);
    else id = (await db.runAsync('INSERT INTO profesionales (nombre, especialidad, telefono, color, activo, creado) VALUES (?, ?, ?, ?, ?, ?)', ...args, ahora())).lastInsertRowId;
    await db.runAsync('DELETE FROM horarios WHERE profesional_id = ?', id);
    for (const h of horarios) await db.runAsync('INSERT INTO horarios (profesional_id, dia_semana, desde, hasta) VALUES (?, ?, ?, ?)', id, h.dia, h.desde, h.hasta);
  });
  return id;
}

/** Con turnos futuros abiertos no se puede quitar al profesional; con historial se desactiva. */
export async function borrarProfesional(db: SQLiteDatabase, id: number, ahoraMomento: string): Promise<'borrado' | 'desactivado' | 'con-turnos'> {
  const futuros = await db.getFirstAsync<{ n: number }>("SELECT COUNT(*) AS n FROM turnos WHERE profesional_id = ? AND inicio > ? AND estado IN ('pendiente', 'confirmado')", id, ahoraMomento);
  if ((futuros?.n ?? 0) > 0) return 'con-turnos';
  const usado = await db.getFirstAsync('SELECT 1 AS si FROM turnos WHERE profesional_id = ? LIMIT 1', id);
  if (usado) {
    await db.runAsync('UPDATE profesionales SET activo = 0 WHERE id = ?', id);
    return 'desactivado';
  }
  await db.runAsync('DELETE FROM profesionales WHERE id = ?', id);
  return 'borrado';
}
