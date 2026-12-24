import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';

import { espacios, radios } from '../../ui/tokens';
import { Hoja } from './Hoja';
import { useReducirMovimiento } from './movimiento';

type Props = { ancho?: DimensionValue; alto?: number; radio?: number; style?: StyleProp<ViewStyle> };

/** Bloque gris con un brillo que cruza de izquierda a derecha mientras carga. Respeta «reducir movimiento». */
export function Esqueleto({ ancho = '100%', alto = 14, radio = 8, style }: Props) {
  const reducir = useReducirMovimiento();
  const [x] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reducir) return;
    const bucle = Animated.loop(Animated.timing(x, { toValue: 1, duration: 1200, easing: Easing.inOut(Easing.ease), useNativeDriver: Platform.OS !== 'web' }));
    bucle.start();
    return () => bucle.stop();
  }, [reducir, x]);
  return (
    <View className="bg-linea dark:bg-noche-linea overflow-hidden" style={[{ width: ancho, height: alto, borderRadius: radio }, style]}>
      {reducir ? null : (
        <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [-220, 420] }) }] }]}>
          <LinearGradient colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.75)', 'rgba(255,255,255,0)']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} className="w-[200px] h-full" />
        </Animated.View>
      )}
    </View>
  );
}

/** Hoja de carga con filas falsas (ícono, título y detalle). */
export function EsqueletoLista({ filas = 4 }: { filas?: number }) {
  return (
    <Hoja relleno={espacios.l} style={{ gap: espacios.l }}>
      {Array.from({ length: filas }, (_, i) => (
        <View key={i} className="flex-row items-center gap-[12px]" accessibilityElementsHidden>
          <Esqueleto ancho={44} alto={44} radio={radios.icono} />
          <View style={{ flex: 1, gap: 8 }}>
            <Esqueleto ancho="62%" alto={14} />
            <Esqueleto ancho="88%" alto={11} />
          </View>
        </View>
      ))}
    </Hoja>
  );
}
