/** Avisos dentro de la app (la campana del inicio). Se arman a partir del estado de la base. */
import { partes } from './agenda';
import { fechaCorta } from './fechas';

export type TipoAviso = 'turno' | 'cancelacion' | 'espera' | 'reclamo';

export interface NuevoAviso {
  /** Única: el mismo hecho nunca genera dos avisos. */
  clave: string;
  /** 'personal', `cliente:<id>` o `cuenta:<id>`. */
  para: string;
  tipo: TipoAviso;
  titulo: string;
  mensaje: string;
  ruta: string | null;
}

export const PARA_PERSONAL = 'personal';
export const paraCliente = (clienteId: number) => `cliente:${clienteId}`;

type TurnoAviso = { id: number; cliente_id: number; cliente: string; servicio: string; inicio: string; estado: string; origen: string; actualizado: string };

/** Turnos de mañana (recordar), reservas hechas por clientes y cancelaciones (oferta del hueco). */
export function avisosDeTurnos(turnos: TurnoAviso[], manana: string): NuevoAviso[] {
  const salida: NuevoAviso[] = [];
  for (const t of turnos) {
    const { fecha, hora } = partes(t.inicio);
    const ruta = `/turno/${t.id}`;
    if (t.estado === 'cancelado') {
      salida.push({ clave: `cancelado:${t.id}`, para: PARA_PERSONAL, tipo: 'cancelacion', titulo: `Se liberó un hueco: ${fechaCorta(fecha)} ${hora}`, mensaje: `${t.cliente} canceló ${t.servicio}. Ofrécelo a la lista de espera.`, ruta: `/oferta/${t.id}` });
      continue;
    }
    if (t.origen === 'cliente' && t.estado === 'pendiente') {
      salida.push({ clave: `reserva-cliente:${t.id}`, para: PARA_PERSONAL, tipo: 'turno', titulo: `Reserva nueva de ${t.cliente}`, mensaje: `${t.servicio} · ${fechaCorta(fecha)} ${hora}`, ruta });
    }
    if (fecha === manana && (t.estado === 'pendiente' || t.estado === 'confirmado')) {
      salida.push({ clave: `manana:${t.id}:${t.inicio}`, para: paraCliente(t.cliente_id), tipo: 'turno', titulo: 'Tu turno es mañana', mensaje: `${t.servicio} a las ${hora}`, ruta });
    }
    if (t.estado === 'confirmado' && t.origen !== 'negocio') {
      salida.push({ clave: `confirmado:${t.id}:${t.inicio}`, para: paraCliente(t.cliente_id), tipo: 'turno', titulo: 'Tu turno quedó confirmado', mensaje: `${t.servicio} · ${fechaCorta(fecha)} ${hora}`, ruta });
    }
  }
  return salida;
}

export const TEXTO_RECLAMO: Record<string, string> = { abierto: 'Recibido', revision: 'En revisión', resuelto: 'Resuelto' };

type ReclamoAviso = { id: number; asunto: string; estado: string; actualizado: string; cuenta_id: number };

/** Reclamos: uno nuevo avisa al negocio; el cambio de estado avisa a quien lo hizo. */
export function avisosDeReclamos(reclamos: ReclamoAviso[]): NuevoAviso[] {
  return reclamos.map((r) =>
    r.estado === 'abierto'
      ? { clave: `reclamo-nuevo:${r.id}`, para: PARA_PERSONAL, tipo: 'reclamo' as const, titulo: 'Reclamo nuevo', mensaje: r.asunto, ruta: `/reclamo/${r.id}` }
      : { clave: `reclamo-${r.estado}:${r.id}:${r.actualizado}`, para: `cuenta:${r.cuenta_id}`, tipo: 'reclamo' as const, titulo: `Tu reclamo: ${TEXTO_RECLAMO[r.estado] ?? r.estado}`, mensaje: r.asunto, ruta: `/reclamo/${r.id}` },
  );
}
