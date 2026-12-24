/**
 * Límite de intentos al iniciar sesión: tras 5 contraseñas equivocadas seguidas de un mismo usuario,
 * ese usuario espera 5 minutos. Reglas puras; el estado se guarda en el almacén del teléfono.
 */
import { borrar, guardar, leer } from './almacen';

export const MAXIMO_INTENTOS = 5;
export const ESPERA_MS = 5 * 60 * 1000;

export interface EstadoIntentos {
  fallos: number;
  /** Momento (ms) hasta el que el usuario no puede intentar; 0 si no está bloqueado. */
  hasta: number;
}

export const SIN_FALLOS: EstadoIntentos = { fallos: 0, hasta: 0 };

/** Milisegundos que faltan para volver a intentar (0 si ya puede). */
export function esperaRestante(e: EstadoIntentos, ahora: number): number {
  return Math.max(0, e.hasta - ahora);
}

/** Suma un fallo; al llegar al máximo bloquea y reinicia la cuenta. */
export function registrarFallo(e: EstadoIntentos, ahora: number): EstadoIntentos {
  const previo = esperaRestante(e, ahora) > 0 ? e : e.hasta ? SIN_FALLOS : e;
  const fallos = previo.fallos + 1;
  if (fallos >= MAXIMO_INTENTOS) return { fallos: 0, hasta: ahora + ESPERA_MS };
  return { fallos, hasta: 0 };
}

/** Texto para la persona: «Espera 4 min» / «Espera 30 s». */
export function textoEspera(ms: number): string {
  const s = Math.ceil(ms / 1000);
  return s >= 60 ? `${Math.ceil(s / 60)} min` : `${s} s`;
}

/** Intentos que quedan antes del bloqueo. */
export const intentosRestantes = (e: EstadoIntentos) => MAXIMO_INTENTOS - e.fallos;

export function leerEstado(texto: string | null): EstadoIntentos {
  try {
    const d = texto ? (JSON.parse(texto) as Partial<EstadoIntentos>) : null;
    if (d && typeof d.fallos === 'number' && typeof d.hasta === 'number') return { fallos: d.fallos, hasta: d.hasta };
  } catch {
    // dañado: se empieza de cero
  }
  return SIN_FALLOS;
}

const clave = (usuario: string) => `turnoya_intentos_${usuario.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '_')}`;

export async function intentosDe(usuario: string): Promise<EstadoIntentos> {
  return leerEstado(await leer(clave(usuario)).catch(() => null));
}

export async function guardarIntentos(usuario: string, e: EstadoIntentos): Promise<void> {
  if (e.fallos === 0 && e.hasta === 0) await borrar(clave(usuario)).catch(() => undefined);
  else await guardar(clave(usuario), JSON.stringify(e)).catch(() => undefined);
}
