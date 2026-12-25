import { useSyncExternalStore } from 'react';

import { guardar, leer } from './almacen';

/** Tamaño del texto de toda la app. */
export type TamanoTexto = 'normal' | 'grande' | 'muy-grande';
export const TAMANOS_TEXTO: { valor: TamanoTexto; texto: string; escala: number }[] = [
  { valor: 'normal', texto: 'Normal', escala: 1 },
  { valor: 'grande', texto: 'Grande', escala: 1.15 },
  { valor: 'muy-grande', texto: 'Muy grande', escala: 1.3 },
];
export const escalaDe = (t: TamanoTexto) => TAMANOS_TEXTO.find((x) => x.valor === t)?.escala ?? 1;

/** Tema de colores: claro, oscuro o el que use el teléfono. */
export type ModoTema = 'claro' | 'oscuro' | 'sistema';
export const esModoTema = (v: unknown): v is ModoTema => v === 'claro' || v === 'oscuro' || v === 'sistema';

/** Preferencias de este teléfono (no viajan en el respaldo). */
export interface Preferencias {
  /** Generar avisos dentro de la app (la campana del inicio). */
  avisosApp: boolean;
  /** Apaga las animaciones aunque el sistema no lo pida. */
  reducirAnimaciones: boolean;
  /** Vista con la que se abre la agenda. */
  vistaAgenda: 'dia' | 'semana';
  /** Tamaño del texto en toda la app. */
  texto: TamanoTexto;
  /** Claro, oscuro o según el sistema. */
  tema: ModoTema;
  /** Ya vio la bienvenida guiada. */
  bienvenidaVista: boolean;
}

const CLAVE = 'turnoya_preferencias';
export const PREFERENCIAS_BASE: Preferencias = { avisosApp: true, reducirAnimaciones: false, vistaAgenda: 'dia', texto: 'normal', tema: 'sistema', bienvenidaVista: false };

let actuales: Preferencias = PREFERENCIAS_BASE;
let cargadas = false;
const oyentes = new Set<() => void>();

/** Mezcla lo guardado con los valores por defecto (descarta claves y valores desconocidos). */
export function leerPreferencias(texto: string | null): Preferencias {
  if (!texto) return PREFERENCIAS_BASE;
  try {
    const d = JSON.parse(texto) as Partial<Preferencias> & { textoGrande?: boolean };
    return {
      avisosApp: typeof d.avisosApp === 'boolean' ? d.avisosApp : PREFERENCIAS_BASE.avisosApp,
      reducirAnimaciones: d.reducirAnimaciones === true,
      vistaAgenda: d.vistaAgenda === 'semana' ? 'semana' : 'dia',
      // `textoGrande` (versión anterior, un interruptor) pasa a «Grande».
      texto: d.texto === 'grande' || d.texto === 'muy-grande' || d.texto === 'normal' ? d.texto : d.textoGrande === true ? 'grande' : 'normal',
      tema: esModoTema(d.tema) ? d.tema : PREFERENCIAS_BASE.tema,
      bienvenidaVista: d.bienvenidaVista === true,
    };
  } catch {
    return PREFERENCIAS_BASE;
  }
}

export async function cargarPreferencias(): Promise<Preferencias> {
  if (!cargadas) {
    actuales = leerPreferencias(await leer(CLAVE).catch(() => null));
    cargadas = true;
    oyentes.forEach((o) => o());
  }
  return actuales;
}

export async function cambiarPreferencias(cambios: Partial<Preferencias>): Promise<void> {
  actuales = { ...actuales, ...cambios };
  oyentes.forEach((o) => o());
  await guardar(CLAVE, JSON.stringify(actuales)).catch(() => undefined);
}

export const preferenciasActuales = () => actuales;

/** Preferencias reactivas: la pantalla se actualiza al cambiarlas. */
export function usePreferencias(): Preferencias {
  return useSyncExternalStore(
    (o) => {
      oyentes.add(o);
      if (!cargadas) cargarPreferencias().catch(() => undefined);
      return () => oyentes.delete(o);
    },
    () => actuales,
    () => actuales,
  );
}

/** Factor de tamaño de letra según la preferencia. */
export function useEscalaTexto(): number {
  return escalaDe(usePreferencias().texto);
}
