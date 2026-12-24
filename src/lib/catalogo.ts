/** Rubros del negocio, categorías de servicios y colores de los profesionales. */
export const RUBROS = [
  { valor: 'barberia', texto: 'Barbería', icono: 'cut' },
  { valor: 'peluqueria', texto: 'Peluquería', icono: 'color-palette' },
  { valor: 'consultorio', texto: 'Consultorio', icono: 'medkit' },
  { valor: 'estetica', texto: 'Estética', icono: 'sparkles' },
] as const;

export const textoRubro = (r: string) => RUBROS.find((x) => x.valor === r)?.texto ?? 'Negocio';

export const CATEGORIAS = [
  { valor: 'corte', texto: 'Corte', icono: 'cut-outline' },
  { valor: 'barba', texto: 'Barba', icono: 'man-outline' },
  { valor: 'color', texto: 'Color', icono: 'color-fill-outline' },
  { valor: 'unas', texto: 'Uñas', icono: 'hand-left-outline' },
  { valor: 'facial', texto: 'Facial', icono: 'happy-outline' },
  { valor: 'consulta', texto: 'Consulta', icono: 'medkit-outline' },
  { valor: 'otro', texto: 'Otro', icono: 'ellipsis-horizontal-circle-outline' },
] as const;

export type Categoria = (typeof CATEGORIAS)[number]['valor'];
export const textoCategoria = (c: string) => CATEGORIAS.find((x) => x.valor === c)?.texto ?? 'Otro';
export const iconoCategoria = (c: string) => CATEGORIAS.find((x) => x.valor === c)?.icono ?? 'ellipsis-horizontal-circle-outline';

/** Colores para distinguir a cada profesional en la agenda. */
export const COLORES_PROFESIONAL = ['#EC4899', '#8B5CF6', '#0EA5E9', '#10B981', '#F59E0B', '#EF4444'] as const;
