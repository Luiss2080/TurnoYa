/** Lista de espera (HU-04, RP-04) y oferta del hueco cancelado (HU-05, RP-05). */
import { franjaDe, partes } from './agenda';
import { fechaValida } from './fechas';

export type Franja = 'manana' | 'tarde' | 'cualquiera';
export type EstadoEspera = 'esperando' | 'ofertado' | 'agendado' | 'retirado';
export type EstadoOferta = 'enviada' | 'aceptada' | 'rechazada' | 'cerrada';

export const FRANJAS: { valor: Franja; texto: string; icono: string }[] = [
  { valor: 'cualquiera', texto: 'Cualquier hora', icono: 'time-outline' },
  { valor: 'manana', texto: 'Mañana', icono: 'sunny-outline' },
  { valor: 'tarde', texto: 'Tarde', icono: 'partly-sunny-outline' },
];

export const textoFranja = (f: string) => FRANJAS.find((x) => x.valor === f)?.texto ?? f;
export const textoEstadoEspera = (e: string) =>
  ({ esperando: 'Esperando', ofertado: 'Con oferta', agendado: 'Agendado', retirado: 'Retirado' })[e as EstadoEspera] ?? e;
export const textoEstadoOferta = (e: string) =>
  ({ enviada: 'Enviada', aceptada: 'Aceptó', rechazada: 'No puede', cerrada: 'Cerrada' })[e as EstadoOferta] ?? e;

export const MENSAJE_RP04 = 'No se duplica el mismo cliente y rango.';
export const MENSAJE_RP05 = 'Si uno acepta se cierran las otras ofertas.';

export type Espera = {
  id: number;
  cliente_id: number;
  servicio_id: number;
  profesional_id: number | null;
  desde: string;
  hasta: string;
  franja: Franja;
  estado: EstadoEspera;
  creado: string;
};

export const estaActiva = (e: { estado: string }) => e.estado === 'esperando' || e.estado === 'ofertado';

export type FormEspera = { clienteId: number | null; servicioId: number | null; desde: string; hasta: string };

/** Valida el pedido y aplica RP-04: el mismo cliente no puede estar dos veces con un rango que se pisa. */
export function validarEspera(f: FormEspera, existentes: Pick<Espera, 'id' | 'cliente_id' | 'desde' | 'hasta' | 'estado'>[], hoy: string): Partial<Record<keyof FormEspera, string>> {
  const e: Partial<Record<keyof FormEspera, string>> = {};
  if (!f.clienteId) e.clienteId = 'Elige el cliente';
  if (!f.servicioId) e.servicioId = 'Elige el servicio';
  if (!fechaValida(f.desde.trim())) e.desde = 'Usa una fecha como 2026-03-15';
  else if (f.desde < hoy) e.desde = 'No puede empezar en el pasado';
  if (!fechaValida(f.hasta.trim())) e.hasta = 'Usa una fecha como 2026-03-20';
  else if (!e.desde && f.hasta < f.desde) e.hasta = 'Debe ser igual o posterior a «Desde»';
  if (!e.clienteId && !e.desde && !e.hasta) {
    const duplicado = existentes.some((x) => estaActiva(x) && x.cliente_id === f.clienteId && x.desde <= f.hasta && f.desde <= x.hasta);
    if (duplicado) e.clienteId = MENSAJE_RP04;
  }
  return e;
}

/** Orden de llegada: primero quien se anotó antes. */
export const ordenLlegada = <T extends { creado: string; id: number }>(lista: T[]) => [...lista].sort((a, b) => a.creado.localeCompare(b.creado) || a.id - b.id);

/**
 * Candidatos para un hueco: personas activas en la lista con el mismo servicio, cuyo rango
 * incluye la fecha, cuya franja coincide y que no piden a otro profesional. Por orden de llegada.
 */
export function candidatosParaHueco<T extends Espera>(hueco: { inicio: string; servicio_id: number; profesional_id: number | null }, lista: T[]): T[] {
  const { fecha, hora } = partes(hueco.inicio);
  const franja = franjaDe(hora);
  return ordenLlegada(
    lista.filter(
      (e) =>
        estaActiva(e) &&
        e.servicio_id === hueco.servicio_id &&
        e.desde <= fecha &&
        fecha <= e.hasta &&
        (e.franja === 'cualquiera' || e.franja === franja) &&
        (e.profesional_id == null || e.profesional_id === hueco.profesional_id),
    ),
  );
}

/** RP-05: al aceptar una oferta, las demás del mismo hueco quedan cerradas. Devuelve el estado nuevo de cada una. */
export function aceptarOferta<T extends { id: number; estado: EstadoOferta }>(ofertas: T[], aceptadaId: number): T[] {
  if (ofertas.some((o) => o.estado === 'aceptada' && o.id !== aceptadaId)) throw new Error(MENSAJE_RP05);
  return ofertas.map((o) => ({ ...o, estado: o.id === aceptadaId ? 'aceptada' : o.estado === 'enviada' ? 'cerrada' : o.estado }));
}

/** ¿El hueco ya se llenó? Entonces no se pueden mandar más ofertas. */
export const huecoCerrado = (ofertas: { estado: string }[]) => ofertas.some((o) => o.estado === 'aceptada');
