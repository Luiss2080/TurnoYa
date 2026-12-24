import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useReducirMovimiento } from './movimiento';
import { Text } from './Texto';

export type DatosToast = { id: number; mensaje: string; tipo?: 'exito' | 'info' | 'error'; accion?: string; onAccion?: () => void };

const ICONO = { exito: 'checkmark-circle', info: 'information-circle', error: 'alert-circle' } as const;
const COLOR = { exito: '#34D399', info: '#F9A8D4', error: '#FCA5A5' } as const;

/** Aviso breve abajo que entra con resorte, se va solo a los 4 s y puede traer «Deshacer». */
export function Toast({ datos, onCerrar }: { datos: DatosToast | null; onCerrar: () => void }) {
  const { bottom } = useSafeAreaInsets();
  const reducir = useReducirMovimiento();
  const [v] = useState(() => new Animated.Value(0));
  const [visible, setVisible] = useState<DatosToast | null>(null);
  const nativo = Platform.OS !== 'web';
  // Un aviso nuevo reemplaza al que está en pantalla.
  if (datos && datos.id !== visible?.id) setVisible(datos);

  useEffect(() => {
    if (!datos) {
      Animated.timing(v, { toValue: 0, duration: reducir ? 0 : 180, useNativeDriver: nativo }).start(() => setVisible(null));
      return;
    }
    v.setValue(0);
    if (reducir) v.setValue(1);
    else Animated.spring(v, { toValue: 1, useNativeDriver: nativo, damping: 16, stiffness: 200 }).start();
    const t = setTimeout(onCerrar, 4000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [datos?.id]);

  if (!visible) return null;
  const tipo = visible.tipo ?? 'exito';
  return (
    <View pointerEvents="box-none" className="absolute left-0 right-0 items-center px-[16px] z-[50]" style={{ bottom: bottom + 96 }}>
      <Animated.View
        accessibilityLiveRegion="polite"
        accessibilityRole="alert"
        className="w-full max-w-[560px] flex-row items-center gap-[12px] bg-tinta dark:bg-noche-suave rounded-boton py-[14px] px-[16px]" style={[estilos.toast, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }, { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) }] }]}
      >
        <Ionicons name={ICONO[tipo]} size={22} color={COLOR[tipo]} />
        <Text className="flex-1 text-white text-[14.5px] font-semibold" numberOfLines={2}>
          {visible.mensaje}
        </Text>
        {visible.accion && visible.onAccion ? (
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => {
              visible.onAccion?.();
              onCerrar();
            }}
          >
            <Text className="text-[#F9A8D4] font-black text-[14.5px]">{visible.accion}</Text>
          </Pressable>
        ) : null}
      </Animated.View>
    </View>
  );
}

const estilos = StyleSheet.create({
  toast: { shadowColor: '#0F172A', shadowOpacity: 0.25, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 10 },
});
