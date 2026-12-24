import { useWindowDimensions } from 'react-native';

/** Ancho máximo del contenido en tableta y pantallas grandes. */
export const ANCHO_MAXIMO = 960;
/** Ancho máximo de hojas inferiores y diálogos. */
export const ANCHO_HOJA = 560;

/** Disposición según el ancho de la ventana (se recalcula al girar la tableta o cambiar el tamaño). */
export function useDisposicion() {
  const { width, height } = useWindowDimensions();
  const tablet = width >= 768;
  const columnas = width >= 1180 ? 3 : tablet ? 2 : 1;
  return { ancho: width, alto: height, tablet, columnas, anchoContenido: Math.min(width, ANCHO_MAXIMO) };
}
