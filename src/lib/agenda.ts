/**
 * Agenda (HU-01): horas, cruces por profesional (RP-01) y horarios disponibles.
 * Un turno guarda `inicio` y `fin` como «AAAA-MM-DD HH:MM» (hora local).
 */
import { aFecha, sumarDias } from './fechas';

/** 0 = domingo … 6 = sábado, como `Date.getDay()`. */
export const DIAS_SEMANA = [
  { valor: 1, texto: 'Lunes', corto: 'Lun' },
  { valor: 2, texto: 'Martes', corto: 'Mar' },
  { valor: 3, texto: 'Miércoles', corto: 'Mié' },
  { valor: 4, texto: 'Jueves', corto: 'Jue' },
  { valor: 5, texto: 'Viernes', corto: 'Vie' },
  { valor: 6, texto: 'Sábado', corto: 'Sáb' },
  { valor: 0, texto: 'Domingo', corto: 'Dom' },
] as const;

export const textoDia = (d: number) => DIAS_SEMANA.find((x) => x.valor === d)?.texto ?? '';

/** Día de la semana (0 = domingo) de una fecha AAAA-MM-DD. */
export const diaDeFecha = (fecha: string) => aFecha(fecha).getDay();

export const esHora = (h: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(h.trim());

/** Acepta «9», «930», «9:30» o «09:30» y devuelve «09:30» (o null). */
export function normalizarHora(texto: string): string | null {
  const t = texto.trim().replace('.', ':');
  let h: number;
  let m: number;
  if (/^\d{1,2}$/.test(t)) [h, m] = [Number(t), 0];
  else if (/^\d{3,4}$/.test(t)) [h, m] = [Number(t.slice(0, -2)), Number(t.slice(-2))];
  else if (/^\d{1,2}:\d{2}$/.test(t)) [h, m] = t.split(':').map(Number) as [number, number];
  else return null;
  if (h > 23 || m > 59) return null;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export const aMinutos = (hora: string) => {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
};

export const deMinutos = (min: number) => `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

/** «2026-03-15 09:30» → { fecha: '2026-03-15', hora: '09:30' }. */
export function partes(momento: string): { fecha: string; hora: string } {
  return { fecha: momento.slice(0, 10), hora: momento.slice(11, 16) };
}

export const momento = (fecha: string, hora: string) => `${fecha} ${hora}`;

/** Fin de un turno que empieza en `fecha hora` y dura `minutos` (puede pasar a otro día). */
export function finDe(fecha: string, hora: string, minutos: number): string {
  const total = aMinutos(hora) + minutos;
  const dias = Math.floor(total / 1440);
  return momento(dias ? sumarDias(fecha, dias) : fecha, deMinutos(total % 1440));
}

/** «45 min», «1 h 30 min». */
export function textoDuracion(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return [h ? `${h} h` : '', m ? `${m} min` : ''].filter(Boolean).join(' ') || '0 min';
}

/** «09:30 – 10:15». */
export const textoRango = (inicio: string, fin: string) => `${partes(inicio).hora} – ${partes(fin).hora}`;

export type Ocupado = { id?: number; inicio: string; fin: string; profesional_id: number | null; estado?: string; cliente?: string };

/** Dos tramos se cruzan si uno empieza antes de que termine el otro (los bordes que se tocan no cruzan). */
export const seCruzan = (a: { inicio: string; fin: string }, b: { inicio: string; fin: string }) => a.inicio < b.fin && b.inicio < a.fin;

export const MENSAJE_RP01 = 'El cruce se valida por profesional, no de forma global.';

/**
 * RP-01: turnos del MISMO profesional que se cruzan con el nuevo. Los de otros profesionales
 * no cuentan, ni los cancelados, ni el propio turno al reprogramarlo.
 */
export function cruces<T extends Ocupado>(nuevo: { id?: number; inicio: string; fin: string; profesional_id: number | null }, existentes: T[]): T[] {
  return existentes.filter(
    (e) => e.estado !== 'cancelado' && e.profesional_id === nuevo.profesional_id && (nuevo.id == null || e.id !== nuevo.id) && seCruzan(nuevo, e),
  );
}

export type Tramo = { desde: string; hasta: string };

/** Paso entre horas ofrecidas al reservar. */
export const PASO_MINUTOS = 15;

/**
 * Horas libres de un profesional en un día: dentro de sus tramos de atención, sin cruzarse con
 * sus turnos y (si es hoy) después de la hora actual. Devuelve «HH:MM».
 */
export function horasDisponibles(
  fecha: string,
  minutos: number,
  tramos: Tramo[],
  ocupados: Ocupado[],
  profesionalId: number,
  opciones: { ahora?: string; paso?: number; ignorarId?: number } = {},
): string[] {
  const paso = opciones.paso ?? PASO_MINUTOS;
  const libres: string[] = [];
  for (const t of [...tramos].sort((a, b) => a.desde.localeCompare(b.desde))) {
    for (let m = aMinutos(t.desde); m + minutos <= aMinutos(t.hasta); m += paso) {
      const hora = deMinutos(m);
      const inicio = momento(fecha, hora);
      if (opciones.ahora && inicio <= opciones.ahora) continue;
      const fin = finDe(fecha, hora, minutos);
      if (cruces({ id: opciones.ignorarId, inicio, fin, profesional_id: profesionalId }, ocupados).length === 0 && !libres.includes(hora)) libres.push(hora);
    }
  }
  return libres;
}

/** ¿El turno cae entero dentro de algún tramo de atención? */
export function dentroDeHorario(hora: string, minutos: number, tramos: Tramo[]): boolean {
  const i = aMinutos(hora);
  return tramos.some((t) => i >= aMinutos(t.desde) && i + minutos <= aMinutos(t.hasta));
}

/** Franja de una hora: mañana (antes de 13:00) o tarde. */
export const franjaDe = (hora: string): 'manana' | 'tarde' => (aMinutos(hora) < 13 * 60 ? 'manana' : 'tarde');

/** Ocupación del día: minutos con turno sobre minutos de atención (0 a 100). */
export function ocupacion(turnos: { inicio: string; fin: string; estado: string }[], tramos: Tramo[]): number {
  const atencion = tramos.reduce((s, t) => s + Math.max(0, aMinutos(t.hasta) - aMinutos(t.desde)), 0);
  if (atencion === 0) return 0;
  const usados = turnos
    .filter((t) => t.estado !== 'cancelado')
    .reduce((s, t) => s + Math.max(0, aMinutos(partes(t.fin).hora) - aMinutos(partes(t.inicio).hora)), 0);
  return Math.min(100, Math.round((usados / atencion) * 100));
}

export function validarTramo(t: Tramo): string | undefined {
  if (!esHora(t.desde) || !esHora(t.hasta)) return 'Usa horas como 09:00';
  if (t.desde >= t.hasta) return 'La hora de cierre debe ser posterior a la de apertura';
  return undefined;
}

/** Los tramos de un mismo día no se pueden pisar. */
export function tramosSeCruzan(tramos: (Tramo & { dia: number })[]): boolean {
  return tramos.some((a, i) => tramos.some((b, j) => j > i && a.dia === b.dia && a.desde < b.hasta && b.desde < a.hasta));
}
