import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

type Props = {
  colores: readonly string[];
  radio?: number;
  /** Dirección: diagonal (por defecto) o horizontal. */
  horizontal?: boolean;
};

/** Relleno con degradado que ocupa todo su contenedor (va detrás del contenido). */
export function FondoDegradado({ colores, radio = 0, horizontal = false }: Props) {
  return (
    <View style={[StyleSheet.absoluteFill, { borderRadius: radio, overflow: 'hidden' }]} pointerEvents="none">
      <LinearGradient
        colors={colores as unknown as [string, string, ...string[]]}
        start={{ x: 0, y: 0 }}
        end={horizontal ? { x: 1, y: 0 } : { x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}
