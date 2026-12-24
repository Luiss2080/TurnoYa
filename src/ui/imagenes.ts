/**
 * Catálogo central de imágenes de la app. Las pantallas importan desde aquí y nunca
 * con `require` sueltos, así cambiar una imagen es tocar una sola línea.
 * Prompts y medidas: docs/IMAGENES-CODEX.md.
 */
import type { Categoria } from '../lib/catalogo';

export const marca = {
  icono: require('../../assets/images/marca/app-icon.png'),
};

export const cabeceras = {
  login: require('../../assets/images/cabeceras/cabecera-login.png'),
  proporcionLogin: 1536 / 977,
  pieLogin: require('../../assets/images/cabeceras/pie-login.png'),
  proporcionPie: 1536 / 466,
  inicio: require('../../assets/images/cabeceras/cabecera-inicio.png'),
  proporcionInicio: 1536 / 685,
};

/** Ilustraciones de estado vacío (640×640, fondo transparente). */
export const vacios = {
  agenda: require('../../assets/images/vacios/vacio-agenda.png'),
  clientes: require('../../assets/images/vacios/vacio-clientes.png'),
  servicios: require('../../assets/images/vacios/vacio-servicios.png'),
  profesionales: require('../../assets/images/vacios/vacio-profesionales.png'),
  espera: require('../../assets/images/vacios/vacio-espera.png'),
  caja: require('../../assets/images/vacios/vacio-caja.png'),
  recordatorios: require('../../assets/images/vacios/vacio-recordatorios.png'),
  busqueda: require('../../assets/images/vacios/vacio-busqueda.png'),
  error: require('../../assets/images/vacios/vacio-error.png'),
  notificaciones: require('../../assets/images/vacios/vacio-notificaciones.png'),
  favoritos: require('../../assets/images/vacios/vacio-favoritos.png'),
  ayuda: require('../../assets/images/vacios/vacio-ayuda.png'),
  historial: require('../../assets/images/vacios/vacio-historial.png'),
  equipo: require('../../assets/images/vacios/vacio-equipo.png'),
};

/** Bienvenida guiada (900×600, transparente). */
export const bienvenida = [
  require('../../assets/images/ilustraciones/onboarding-1.png'),
  require('../../assets/images/ilustraciones/onboarding-2.png'),
  require('../../assets/images/ilustraciones/onboarding-3.png'),
] as const;
export const proporcionBienvenida = 900 / 600;

/** Catálogo de categorías de servicios (512×512, transparente). */
export const categorias: Record<Categoria, number> = {
  corte: require('../../assets/images/categorias/categoria-corte.png'),
  barba: require('../../assets/images/categorias/categoria-barba.png'),
  color: require('../../assets/images/categorias/categoria-color.png'),
  unas: require('../../assets/images/categorias/categoria-unas.png'),
  facial: require('../../assets/images/categorias/categoria-facial.png'),
  consulta: require('../../assets/images/categorias/categoria-consulta.png'),
  otro: require('../../assets/images/categorias/categoria-otro.png'),
};

export function imagenCategoria(c: string): number {
  return categorias[(c in categorias ? c : 'otro') as Categoria];
}
