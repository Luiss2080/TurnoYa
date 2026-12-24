/** Cálculos de la pantalla de estadísticas: turnos por mes, por estado, por profesional y ausencias. */
import { ESTADOS_TURNO } from './turnos';

export type Serie = { clave: string; etiqueta: string; valor: number; color?: string };

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

/** Cuántas fechas caen en cada uno de los últimos `meses` meses (incluido el actual). */
export function porMes(fechas: string[], hoy: string, meses = 6): Serie[] {
  const [a, m] = hoy.split('-').map(Number);
  const series: Serie[] = [];
  for (let i = meses - 1; i >= 0; i--) {
    const d = new Date(a, m - 1 - i, 1);
    const clave = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    series.push({ clave, etiqueta: MESES[d.getMonth()], valor: fechas.filter((f) => f.startsWith(clave)).length });
  }
  return series;
}

export function porEstado(turnos: { estado: string }[]): Serie[] {
  return ESTADOS_TURNO.map((e) => ({ clave: e.valor, etiqueta: e.texto, valor: turnos.filter((t) => t.estado === e.valor).length })).filter((s) => s.valor > 0);
}

/** Turnos atendidos o abiertos por profesional (sin cancelados), de mayor a menor. */
export function porProfesional(turnos: { estado: string; profesional: string; color: string }[]): Serie[] {
  const mapa = new Map<string, Serie>();
  for (const t of turnos) {
    if (t.estado === 'cancelado') continue;
    const s = mapa.get(t.profesional) ?? { clave: t.profesional, etiqueta: t.profesional, valor: 0, color: t.color };
    s.valor += 1;
    mapa.set(t.profesional, s);
  }
  return [...mapa.values()].sort((a, b) => b.valor - a.valor);
}

/** Servicios más pedidos. */
export function serviciosTop(turnos: { estado: string; servicio: string }[], n = 5): Serie[] {
  const mapa = new Map<string, number>();
  for (const t of turnos) if (t.estado !== 'cancelado') mapa.set(t.servicio, (mapa.get(t.servicio) ?? 0) + 1);
  return [...mapa.entries()].map(([k, v]) => ({ clave: k, etiqueta: k, valor: v })).sort((a, b) => b.valor - a.valor).slice(0, n);
}

/** Porcentaje de ausencias sobre los turnos que ya pasaron (atendidos + ausentes). */
export function tasaAusencias(turnos: { estado: string }[]): number {
  const cerrados = turnos.filter((t) => t.estado === 'atendido' || t.estado === 'ausente');
  if (!cerrados.length) return 0;
  return Math.round((cerrados.filter((t) => t.estado === 'ausente').length / cerrados.length) * 100);
}

/** Ingresos netos (pagos menos devoluciones) por mes. */
export function ingresosPorMes(pagos: { tipo: string; monto: number; fecha: string }[], hoy: string, meses = 6): Serie[] {
  return porMes([], hoy, meses).map((s) => ({
    ...s,
    valor: Math.round(pagos.filter((p) => p.fecha.startsWith(s.clave)).reduce((t, p) => t + (p.tipo === 'devolucion' ? -p.monto : p.monto), 0)),
  }));
}
