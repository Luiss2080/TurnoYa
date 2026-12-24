/** Estados del turno, acciones permitidas, cancelación (RP-02) y recordatorio (RP-03). */
import { partes } from './agenda';
import { fechaConDia } from './fechas';

export type EstadoTurno = 'pendiente' | 'confirmado' | 'atendido' | 'ausente' | 'cancelado';
export type AccionTurno = 'confirmar' | 'atender' | 'ausente' | 'cancelar' | 'reprogramar' | 'recordar' | 'cobrar';

export const ESTADOS_TURNO: { valor: EstadoTurno; texto: string; icono: string }[] = [
  { valor: 'pendiente', texto: 'Pendiente', icono: 'time-outline' },
  { valor: 'confirmado', texto: 'Confirmado', icono: 'checkmark-circle-outline' },
  { valor: 'atendido', texto: 'Atendido', icono: 'ribbon-outline' },
  { valor: 'ausente', texto: 'No vino', icono: 'person-remove-outline' },
  { valor: 'cancelado', texto: 'Cancelado', icono: 'close-circle-outline' },
];

export const textoEstado = (e: string) => ESTADOS_TURNO.find((x) => x.valor === e)?.texto ?? e;

/** Un turno está abierto mientras todavía puede pasar (pendiente o confirmado). */
export const estaAbierto = (e: string) => e === 'pendiente' || e === 'confirmado';

/** Acciones que admite un turno según su estado, quién lo mira y si ya pasó. */
export function accionesTurno(t: { estado: string; inicio: string }, ahora: string, esCliente: boolean): AccionTurno[] {
  if (!estaAbierto(t.estado)) return esCliente ? [] : t.estado === 'atendido' ? ['cobrar'] : [];
  const futuro = t.inicio > ahora;
  if (esCliente) return futuro ? ['reprogramar', 'cancelar'] : [];
  const a: AccionTurno[] = [];
  if (t.estado === 'pendiente') a.push('confirmar');
  a.push('atender', 'ausente', 'cobrar');
  if (futuro) a.push('reprogramar', 'recordar');
  a.push('cancelar');
  return a;
}

export const MENSAJE_RP02 = 'Al cancelar se registra si se devuelve o se retiene.';
export const MENSAJE_RP03 = 'Un turno cancelado no se recuerda.';

export type DestinoAnticipo = 'devuelto' | 'retenido';

/** RP-02: si el turno tiene anticipo, cancelar exige decir si se devuelve o se retiene. */
export function validarCancelacion(d: { anticipo: number; destino: DestinoAnticipo | null; motivo: string }): Partial<Record<'destino' | 'motivo', string>> {
  const e: Partial<Record<'destino' | 'motivo', string>> = {};
  if (d.anticipo > 0 && d.destino !== 'devuelto' && d.destino !== 'retenido') e.destino = MENSAJE_RP02;
  if (d.motivo.trim().length > 200) e.motivo = 'Máximo 200 caracteres';
  return e;
}

/** RP-03: solo se recuerda un turno abierto que todavía no pasó. */
export function puedeRecordar(t: { estado: string; inicio: string }, ahora: string): { ok: true } | { ok: false; error: string } {
  if (t.estado === 'cancelado') return { ok: false, error: MENSAJE_RP03 };
  if (!estaAbierto(t.estado)) return { ok: false, error: 'Este turno ya terminó: no hace falta recordarlo.' };
  if (t.inicio <= ahora) return { ok: false, error: 'La hora del turno ya pasó.' };
  return { ok: true };
}

/** Turnos de mañana que todavía no se recordaron (la «lista de mañana» de HU-03). */
export function paraRecordar<T extends { estado: string; inicio: string; recordado: string | null }>(turnos: T[], manana: string): T[] {
  return turnos.filter((t) => t.inicio.startsWith(manana) && estaAbierto(t.estado)).sort((a, b) => Number(!!a.recordado) - Number(!!b.recordado) || a.inicio.localeCompare(b.inicio));
}

/** «Mañana lunes 16 de marzo a las 09:30». */
export function textoCuando(inicio: string): string {
  const { fecha, hora } = partes(inicio);
  return `${fechaConDia(fecha)} a las ${hora}`;
}

/** Límite de anticipación para que el cliente reserve. */
export const MAXIMO_DIAS_RESERVA = 60;

/** Horas mínimas antes del turno para que el cliente cancele o reprograme desde la app. */
export const HORAS_MINIMAS_CAMBIO = 2;

/** ¿Al cliente todavía le alcanza el tiempo para cambiar el turno él mismo? */
export function clientePuedeCambiar(inicio: string, ahora: Date): boolean {
  const [f, h] = [inicio.slice(0, 10), inicio.slice(11, 16)];
  const [a, m, d] = f.split('-').map(Number);
  const [hh, mm] = h.split(':').map(Number);
  const cuando = new Date(a, m - 1, d, hh, mm).getTime();
  return cuando - ahora.getTime() >= HORAS_MINIMAS_CAMBIO * 3_600_000;
}

/** «AAAA-MM-DD HH:MM» de un Date local. */
export function ahoraMomento(d: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
