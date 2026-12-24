import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from 'expo-router/build/layouts/Tabs';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colores, degradados } from '../../ui/tokens';
import { useReducirMovimiento } from './movimiento';
import { Text } from './Texto';

/** Ícono de pestaña que salta con resorte al activarse. */
function IconoPestana({ nombre, activa }: { nombre: keyof typeof Ionicons.glyphMap; activa: boolean }) {
  const reducir = useReducirMovimiento();
  const [v] = useState(() => new Animated.Value(activa ? 1 : 0));
  useEffect(() => {
    if (reducir) v.setValue(activa ? 1 : 0);
    else Animated.spring(v, { toValue: activa ? 1 : 0, useNativeDriver: Platform.OS !== 'web', speed: 18, bounciness: 12 }).start();
  }, [activa, reducir, v]);
  return (
    <Animated.View style={{ transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.15] }) }, { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -2] }) }] }}>
      <Ionicons name={nombre} size={24} color={activa ? '#F9A8D4' : colores.blanco} />
    </Animated.View>
  );
}

export type Pestana = { icono: keyof typeof Ionicons.glyphMap; iconoActivo: keyof typeof Ionicons.glyphMap; titulo: string };

type Props = BottomTabBarProps & {
  pestanas: Record<string, Pestana>;
  /** Ruta del botón central elevado (por ejemplo «cobrar»). */
  central?: string;
  onCentral?: () => void;
};

/** Barra inferior flotante oscura con botón central redondo, como la de CrucePass. */
export function BarraInferior({ state, navigateToTab, pestanas, central, onCentral }: Props) {
  const { bottom } = useSafeAreaInsets();
  return (
    <View className="absolute left-0 right-0 bottom-0 px-[12px]" style={{ paddingBottom: Math.max(bottom, 10) }} pointerEvents="box-none">
      <LinearGradient colors={degradados.barra as unknown as [string, string]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} className="w-full max-w-[640px] self-center flex-row items-end h-[70px] rounded-[30px] pb-[10px]" style={estilos.barra}>
        {state.routes.map((ruta, i) => {
          const p = pestanas[ruta.name];
          if (!p) return null;
          const activa = state.index === i;
          if (ruta.name === central) {
            return (
              <Pressable
                key={ruta.key}
                onPress={onCentral}
                accessibilityRole="button"
                accessibilityLabel={p.titulo}
                className="flex-1 items-center justify-end gap-[2px]"
              >
                <View className="w-[68px] h-[68px] rounded-[34px] bg-white dark:bg-noche-superficie items-center justify-center -mt-[34px]">
                  <LinearGradient colors={degradados.acento as unknown as [string, string]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} className="w-[58px] h-[58px] rounded-[29px] items-center justify-center">
                    <Ionicons name={p.icono} size={30} color={colores.blanco} />
                  </LinearGradient>
                </View>
                <Text className="text-white text-[11.5px] font-bold" style={{ marginTop: 2 }}>{p.titulo}</Text>
              </Pressable>
            );
          }
          return (
            <Pressable
              key={ruta.key}
              onPress={() => {
                if (!activa) navigateToTab(ruta.key);
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: activa }}
              accessibilityLabel={p.titulo}
              className="flex-1 items-center justify-end gap-[2px]"
            >
              <IconoPestana nombre={activa ? p.iconoActivo : p.icono} activa={activa} />
              <Text className={`text-[11.5px] font-bold ${activa ? 'text-[#F9A8D4]' : 'text-white'}`} numberOfLines={1}>
                {p.titulo}
              </Text>
            </Pressable>
          );
        })}
      </LinearGradient>
    </View>
  );
}

const estilos = StyleSheet.create({
  barra: { shadowColor: '#0F172A', shadowOpacity: 0.25, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 12 },
});
