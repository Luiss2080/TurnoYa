/** Texto plano de la agenda de un día para compartir por WhatsApp o copiar. */
import { partes } from './agenda';
import { fechaConDia } from './fechas';
import { textoEstado } from './turnos';

export function textoAgenda(negocio: string, fecha: string, turnos: { inicio: string; fin: string; cliente: string; servicio: string; profesional: string; estado: string }[]): string {
  const lineas = turnos
    .filter((t) => t.estado !== 'cancelado')
    .map((t) => `${partes(t.inicio).hora}–${partes(t.fin).hora} · ${t.profesional} · ${t.cliente} · ${t.servicio} (${textoEstado(t.estado)})`);
  return [`${negocio} — agenda del ${fechaConDia(fecha)}`, '', ...(lineas.length ? lineas : ['Sin turnos.'])].join('\n');
}
