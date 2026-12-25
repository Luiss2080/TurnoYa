/**
 * Tema claro / oscuro. Las clases usan variantes `dark:` (paleta `noche` de tailwind.config.js); lo que va en
 * estilos en línea (fondo de las hojas, color de íconos y gráficos, la pila de navegación) toma los colores de `useTema()`.
 */
import { colorScheme, useColorScheme } from 'nativewind';
import { Platform } from 'react-native';

import type { ModoTema } from '../lib/preferencias';
import { colores } from './tokens';

export type { ModoTema };

export const MODOS_TEMA: { valor: ModoTema; texto: string; icono: 'sunny' | 'moon' | 'phone-portrait' }[] = [
  { valor: 'claro', texto: 'Claro', icono: 'sunny' },
  { valor: 'oscuro', texto: 'Oscuro', icono: 'moon' },
  { valor: 'sistema', texto: 'Sistema', icono: 'phone-portrait' },
];

export const PALETAS = {
  claro: {
    fondo: colores.fondo,
    superficie: colores.blanco,
    suave: colores.rosaSuave,
    rosa: colores.rosaClaro,
    borde: colores.bordeRosa,
    tinta: colores.tinta,
    gris: colores.gris,
    linea: colores.linea,
    marca: colores.oscuro,
    peligro: colores.peligro,
  },
  oscuro: {
    fondo: '#1A0711',
    superficie: '#2A0F1E',
    suave: '#3A1729',
    rosa: '#4A1C34',
    borde: '#6B2A4C',
    tinta: '#FCEAF3',
    gris: '#C9A3B6',
    linea: '#44203A',
    marca: '#F9A8D4',
    peligro: '#FCA5A5',
  },
} as const;

export type Paleta = { [K in keyof (typeof PALETAS)['claro']]: string };

/** Valor que se pasa a NativeWind para cada modo elegido. */
export const esquemaDe = (modo: ModoTema) => (modo === 'claro' ? 'light' : modo === 'oscuro' ? 'dark' : 'system');

/**
 * Aplica el modo a toda la app (clases dark: y useTema). En la web el modo por clase no sigue al sistema
 * por sí solo (NativeWind quita la clase «dark» con «system»), así que ahí se escucha prefers-color-scheme.
 * Devuelve cómo dejar de escuchar.
 */
export function aplicarTema(modo: ModoTema): () => void {
  const poner = (esquema: 'light' | 'dark' | 'system') => {
    try {
      colorScheme.set(esquema);
    } catch (e) {
      console.error(e);
    }
  };
  if (Platform.OS !== 'web' || modo !== 'sistema') {
    poner(esquemaDe(modo));
    return () => undefined;
  }
  const consulta = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  const seguir = () => poner(consulta?.matches ? 'dark' : 'light');
  seguir();
  consulta?.addEventListener('change', seguir);
  return () => consulta?.removeEventListener('change', seguir);
}

/** Paleta del tema que se ve ahora. */
export function useTema(): { oscuro: boolean; c: Paleta } {
  const { colorScheme: actual } = useColorScheme();
  const oscuro = actual === 'dark';
  return { oscuro, c: oscuro ? PALETAS.oscuro : PALETAS.claro };
}
