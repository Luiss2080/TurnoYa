import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { colores, degradados, radios } from '../../ui/tokens';

export type VarianteIcono = 'marca' | 'oscuro' | 'acento' | 'exito' | 'aviso' | 'peligro';

const DEGRADADOS: Record<VarianteIcono, readonly [string, string]> = {
  marca: degradados.icono,
  oscuro: degradados.iconoOscuro,
  acento: degradados.acento,
  exito: degradados.exito,
  aviso: ['#FCD34D', colores.aviso],
  peligro: degradados.peligro,
};

type Props = {
  icono: keyof typeof Ionicons.glyphMap;
  /** Lado del cuadrado; por defecto 48. */
  tamano?: number;
  variante?: VarianteIcono;
};

/** Ícono blanco dentro de un cuadrado redondeado con degradado (como los íconos verdes de CrucePass). */
export function IconoMarca({ icono, tamano = 48, variante = 'marca' }: Props) {
  const radio = Math.round((radios.icono * tamano) / 48);
  return (
    <LinearGradient
      colors={DEGRADADOS[variante] as unknown as [string, string]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ width: tamano, height: tamano, borderRadius: radio, alignItems: 'center', justifyContent: 'center' }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Ionicons name={icono} size={Math.round(tamano * 0.5)} color={colores.blanco} />
    </LinearGradient>
  );
}
