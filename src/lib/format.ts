import { hoyISO } from './fechas';

export { hoyISO };

/** Formatea un monto en bolivianos: 1234.5 -> "Bs 1.234,50". */
export function formatearMonto(valor: number): string {
  const negativo = valor < 0;
  const [entero, decimales] = Math.abs(valor).toFixed(2).split('.');
  const miles = entero.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${negativo ? '-' : ''}Bs ${miles},${decimales}`;
}

/** Como formatearMonto pero sin ",00" cuando es entero: 4850 -> "Bs 4.850". */
export function formatearMontoCorto(valor: number): string {
  const completo = formatearMonto(valor);
  return completo.endsWith(',00') ? completo.slice(0, -3) : completo;
}

/** Peso legible: 12.5 -> "12,5 kg"; 0.35 -> "350 g". */
export function formatearPeso(kg: number | null | undefined): string {
  if (kg == null || !Number.isFinite(kg) || kg <= 0) return 'Sin dato';
  if (kg < 1) return `${Math.round(kg * 1000)} g`;
  return `${String(Math.round(kg * 100) / 100).replace('.', ',')} kg`;
}

/** Saludo según la hora local (0-23). */
export function saludoPorHora(hora: number): string {
  if (hora >= 5 && hora < 12) return 'Buenos días';
  if (hora >= 12 && hora < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

/** Iniciales de un nombre («Ana Salvatierra» → «AS»). */
export function iniciales(nombre: string): string {
  const partes = nombre.trim().split(/\s+/).filter((p) => !/^(dr|dra)\.?$/i.test(p));
  return ((partes[0]?.[0] ?? '') + (partes[1]?.[0] ?? '')).toUpperCase() || '?';
}

/** «1 turno», «3 turnos»: cantidad con el sustantivo en singular o plural. */
export function cantidad(n: number, singular: string, plural = `${singular}s`): string {
  return `${n} ${n === 1 ? singular : plural}`;
}
