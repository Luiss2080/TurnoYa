import { fechaConDia } from './fechas';
import { sinTildes } from './texto';

/** Filtros del historial de actividad (reservas, cambios, cobros, cancelaciones). */
export type FiltroHistorial = 'todo' | 'reservas' | 'cambios' | 'pagos' | 'cancelaciones';

export const FILTROS_HISTORIAL: { valor: FiltroHistorial; texto: string }[] = [
  { valor: 'todo', texto: 'Todo' },
  { valor: 'reservas', texto: 'Reservas' },
  { valor: 'cambios', texto: 'Cambios' },
  { valor: 'pagos', texto: 'Pagos' },
  { valor: 'cancelaciones', texto: 'Cancelaciones' },
];

const GRUPOS: Record<Exclude<FiltroHistorial, 'todo'>, string[]> = {
  reservas: ['reserva', 'espera'],
  cambios: ['reprogramacion', 'confirmado', 'atendido', 'ausente', 'recordatorio'],
  pagos: ['pago'],
  cancelaciones: ['cancelacion', 'cancelado'],
};

export const TEXTO_ACCION: Record<string, { texto: string; icono: string }> = {
  reserva: { texto: 'Reserva', icono: 'calendar-outline' },
  reprogramacion: { texto: 'Reprogramado', icono: 'swap-horizontal-outline' },
  cancelacion: { texto: 'Cancelado', icono: 'close-circle-outline' },
  confirmado: { texto: 'Confirmado', icono: 'checkmark-circle-outline' },
  atendido: { texto: 'Atendido', icono: 'ribbon-outline' },
  ausente: { texto: 'No vino', icono: 'person-remove-outline' },
  pago: { texto: 'Pago', icono: 'cash-outline' },
  recordatorio: { texto: 'Recordatorio', icono: 'logo-whatsapp' },
  espera: { texto: 'Lista de espera', icono: 'hourglass-outline' },
};

export const textoAccion = (a: string) => TEXTO_ACCION[a]?.texto ?? a;

export function pasaFiltro(accion: string, filtro: FiltroHistorial): boolean {
  return filtro === 'todo' || GRUPOS[filtro].includes(accion);
}

/** Filtra por tipo y texto (sin importar tildes) y ordena de lo más nuevo a lo más viejo. */
export function filtrarHistorial<T extends { accion: string; detalle: string; cliente: string | null; servicio: string | null; fecha: string; id: number }>(
  eventos: T[],
  filtro: FiltroHistorial,
  busqueda: string,
): T[] {
  const q = sinTildes(busqueda.trim());
  return eventos
    .filter((e) => pasaFiltro(e.accion, filtro) && (!q || sinTildes(`${e.detalle} ${e.cliente ?? ''} ${e.servicio ?? ''} ${textoAccion(e.accion)}`).includes(q)))
    .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id);
}

/** Agrupa una lista ya ordenada por fecha con un título por día («Hoy», «Ayer» o la fecha con el día). */
export function agruparPorFecha<T>(lista: T[], hoy: string, ayer: string, fechaDe: (x: T) => string): { titulo: string; fecha: string; items: T[] }[] {
  const grupos: { titulo: string; fecha: string; items: T[] }[] = [];
  for (const item of lista) {
    const fecha = fechaDe(item).slice(0, 10);
    let g = grupos[grupos.length - 1];
    if (!g || g.fecha !== fecha) {
      const titulo = fecha === hoy ? 'Hoy' : fecha === ayer ? 'Ayer' : fechaConDia(fecha).replace(/^./, (c) => c.toUpperCase());
      g = { titulo, fecha, items: [] };
      grupos.push(g);
    }
    g.items.push(item);
  }
  return grupos;
}
