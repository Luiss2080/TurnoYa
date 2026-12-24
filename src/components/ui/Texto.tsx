/**
 * Text y TextInput de toda la app: escalan el tamaño de letra elegido en Preferencias (Normal, Grande,
 * Muy grande). Todas las pantallas los importan desde aquí en lugar de 'react-native'.
 * El tamaño se toma del estilo en línea o de las clases text-[15px] y leading-[20px].
 */
import { createContext, useContext } from 'react';
import { StyleSheet, Text as TextoRN, TextInput as CampoRN, type TextInputProps, type TextProps } from 'react-native';

/** Escala del texto (1 = normal). La pone app/_layout.tsx según las preferencias. */
export const EscalaTexto = createContext(1);

/** Tamaño y alto de línea escritos como clases arbitrarias (text-[15px], leading-[20px]). */
export function medidasDeClase(className?: string): { fontSize?: number; lineHeight?: number } {
  const tam = className?.match(/(?:^|\s)text-\[(\d+(?:\.\d+)?)px\]/);
  const alto = className?.match(/(?:^|\s)leading-\[(\d+(?:\.\d+)?)px\]/);
  return { fontSize: tam ? Number(tam[1]) : undefined, lineHeight: alto ? Number(alto[1]) : undefined };
}

/** Estilo con el tamaño multiplicado por la escala. Sin tamaño propio, el texto anidado hereda el del padre (ya escalado). */
export function escalar<S>(style: S, escala: number, className?: string): S | [S, { fontSize: number; lineHeight?: number }] {
  if (escala === 1) return style;
  const plano = (StyleSheet.flatten(style as never) ?? {}) as { fontSize?: number; lineHeight?: number };
  const deClase = medidasDeClase(className);
  const fontSize = plano.fontSize ?? deClase.fontSize;
  const lineHeight = plano.lineHeight ?? deClase.lineHeight;
  if (!fontSize) return style;
  return [style, { fontSize: fontSize * escala, ...(lineHeight ? { lineHeight: lineHeight * escala } : null) }];
}

export function Text({ style, className, ...resto }: TextProps) {
  const escala = useContext(EscalaTexto);
  return <TextoRN {...resto} className={className} style={escalar(style, escala, className)} />;
}

export function TextInput({ style, className, ...resto }: TextInputProps) {
  const escala = useContext(EscalaTexto);
  return <CampoRN {...resto} className={className} style={escalar(style, escala, className)} />;
}
