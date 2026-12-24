import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colores, degradados, espacios, radios, sombra } from '../../ui/tokens';
import { useTema } from '../../ui/tema';

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Relleno interno; por defecto 16. */
  relleno?: number;
  /** Curva de acento en la esquina inferior derecha, como las tarjetas de CrucePass. */
  acento?: boolean;
  className?: string;
};

/** Tarjeta blanca con esquinas de 24 y sombra suave (la «hoja» de CrucePass). */
export function Hoja({ children, style, relleno = espacios.l, acento, className }: Props) {
  const { c } = useTema();
  return (
    <View className={className} style={[estilos.hoja, { padding: relleno, backgroundColor: c.superficie }, style]}>
      {acento ? (
        <View className="absolute top-0 left-0 right-0 bottom-0 rounded-tarjeta overflow-hidden" pointerEvents="none">
          <LinearGradient colors={degradados.acento as unknown as [string, string]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} className="absolute -right-[130px] -bottom-[130px] w-[210px] h-[210px] rounded-[105px]" />
          <View className="absolute -right-[144px] -bottom-[144px] w-[210px] h-[210px] rounded-[105px] bg-white dark:bg-noche-superficie" />
        </View>
      ) : null}
      {children}
    </View>
  );
}

const estilos = StyleSheet.create({
  hoja: {
    backgroundColor: colores.blanco,
    borderRadius: radios.tarjeta,
    ...sombra,
  },
});
