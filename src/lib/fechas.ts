/** Fechas en texto ISO local (AAAA-MM-DD), sin desfases de zona horaria. */

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const DIAS_CORTOS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];

/** Fecha local en formato AAAA-MM-DD. */
export function hoyISO(fecha: Date = new Date()): string {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

/** ¿Es una fecha AAAA-MM-DD que existe en el calendario? */
export function fechaValida(texto: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const [a, m, d] = texto.split('-').map(Number);
  const f = new Date(a, m - 1, d);
  return f.getFullYear() === a && f.getMonth() === m - 1 && f.getDate() === d;
}

/** AAAA-MM-DD → Date local a medianoche. */
export function aFecha(iso: string): Date {
  const [a, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Date(a, m - 1, d);
}

export function sumarDias(iso: string, dias: number): string {
  const f = aFecha(iso);
  f.setDate(f.getDate() + dias);
  return hoyISO(f);
}

/** Días de `desde` a `hasta` (positivo si `hasta` es posterior). */
export function diasEntre(desde: string, hasta: string): number {
  return Math.round((aFecha(hasta).getTime() - aFecha(desde).getTime()) / 86_400_000);
}

/** «12/03/2026». */
export function fechaCorta(iso: string | null | undefined): string {
  if (!iso) return '—';
  const [a, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}/${a}`;
}

/** «12 de marzo de 2026». */
export function fechaLarga(iso: string): string {
  const f = aFecha(iso);
  return `${f.getDate()} de ${MESES[f.getMonth()]} de ${f.getFullYear()}`;
}

/** «12 mar». */
export function fechaDiaMes(iso: string): string {
  const f = aFecha(iso);
  return `${f.getDate()} ${MESES_CORTOS[f.getMonth()]}`;
}

/** «lunes 12 de marzo». */
export function fechaConDia(iso: string): string {
  const f = aFecha(iso);
  return `${DIAS[f.getDay()]} ${f.getDate()} de ${MESES[f.getMonth()]}`;
}

export function diaCorto(iso: string): string {
  return DIAS_CORTOS[aFecha(iso).getDay()];
}

export function nombreMes(indice: number): string {
  return MESES[indice];
}

/** Lunes de la semana de la fecha. */
export function inicioSemana(iso: string): string {
  const f = aFecha(iso);
  const desde = (f.getDay() + 6) % 7; // lunes = 0
  return sumarDias(iso, -desde);
}

/** Los 7 días (lunes a domingo) de la semana que empieza en `lunes`. */
export function diasDeSemana(lunes: string): string[] {
  return Array.from({ length: 7 }, (_, i) => sumarDias(lunes, i));
}

/** «En 3 días», «Mañana», «Hoy», «Ayer», «Hace 5 días». */
export function relativo(iso: string, hoy: string): string {
  const d = diasEntre(hoy, iso);
  if (d === 0) return 'Hoy';
  if (d === 1) return 'Mañana';
  if (d === -1) return 'Ayer';
  if (d > 1) return d < 60 ? `En ${d} días` : `En ${Math.round(d / 30)} meses`;
  return -d < 60 ? `Hace ${-d} días` : `Hace ${Math.round(-d / 30)} meses`;
}

/** Edad legible: «3 años», «1 año y 2 meses», «5 meses», «2 semanas». */
export function edad(nacimiento: string | null | undefined, hoy: string): string {
  if (!nacimiento || !fechaValida(nacimiento)) return 'Edad sin dato';
  const n = aFecha(nacimiento);
  const h = aFecha(hoy);
  if (n > h) return 'Edad sin dato';
  let meses = (h.getFullYear() - n.getFullYear()) * 12 + (h.getMonth() - n.getMonth());
  if (h.getDate() < n.getDate()) meses--;
  if (meses < 1) {
    const semanas = Math.floor(diasEntre(nacimiento, hoy) / 7);
    return semanas <= 1 ? 'Recién nacido' : `${semanas} semanas`;
  }
  const anios = Math.floor(meses / 12);
  const resto = meses % 12;
  if (anios === 0) return resto === 1 ? '1 mes' : `${resto} meses`;
  const a = anios === 1 ? '1 año' : `${anios} años`;
  if (resto === 0 || anios >= 3) return a;
  return `${a} y ${resto === 1 ? '1 mes' : `${resto} meses`}`;
}
