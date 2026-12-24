/**
 * Tokens de diseño de TurnoYa con las medidas de CrucePass: radios 24 / 18 / 999,
 * sombra suave 0 4 16 al 7 % y degradados de marca (rosa #EC4899) para íconos y botones.
 */
export const colores = {
  profundo: '#831843',
  oscuro: '#9D174D',
  secundario: '#BE185D',
  primario: '#EC4899',
  acento: '#8B5CF6',
  acentoOscuro: '#6D28D9',
  exito: '#10B981',
  exitoOscuro: '#047857',
  aviso: '#F59E0B',
  avisoOscuro: '#92400E',
  peligro: '#DC2626',
  fondo: '#FDF2F8',
  tinta: '#0F172A',
  gris: '#5F6F86',
  linea: '#E2E8F0',
  blanco: '#FFFFFF',
  rosaClaro: '#FCE7F3',
  rosaSuave: '#FFF5FA',
  bordeRosa: '#FBCFE8',
} as const;

export const radios = {
  tarjeta: 24,
  boton: 18,
  campo: 16,
  icono: 14,
  pildora: 999,
} as const;

export const espacios = {
  xs: 4,
  s: 8,
  m: 12,
  l: 16,
  xl: 20,
  xxl: 24,
} as const;

/** Sombra de las hojas y tarjetas: 0 4 16 #0F172A al 7 %. */
export const sombra = {
  shadowColor: '#0F172A',
  shadowOpacity: 0.07,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
} as const;

/** Degradados de marca (de arriba a la izquierda a abajo a la derecha). */
export const degradados = {
  icono: [colores.primario, colores.secundario] as const,
  iconoOscuro: [colores.secundario, colores.profundo] as const,
  boton: [colores.profundo, colores.oscuro, colores.primario] as const,
  acento: ['#A78BFA', '#7C3AED'] as const,
  exito: ['#34D399', '#059669'] as const,
  peligro: ['#F87171', '#DC2626'] as const,
  barra: ['#831843', '#500724'] as const,
  cabecera: ['rgba(131,24,67,0.97)', 'rgba(157,23,77,0.80)', 'rgba(236,72,153,0.05)'] as const,
};

export const tipografia = {
  titulo: { fontSize: 22, fontWeight: '800' as const },
  seccion: { fontSize: 17, fontWeight: '800' as const },
  cuerpo: { fontSize: 14, fontWeight: '400' as const },
  nota: { fontSize: 12, fontWeight: '400' as const },
};
