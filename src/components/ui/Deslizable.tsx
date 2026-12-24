import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, PanResponder, Platform, Pressable, View } from 'react-native';

import { colores } from '../../ui/tokens';
import { Text } from './Texto';

type AccionDeslizar = { icono: keyof typeof Ionicons.glyphMap; texto: string; color: string; onPress: () => void };

type Props = {
  children: ReactNode;
  /** Acción al deslizar hacia la izquierda (aparece a la derecha). */
  derecha?: AccionDeslizar;
  /** Acción al deslizar hacia la derecha (aparece a la izquierda). */
  izquierda?: AccionDeslizar;
};

const UMBRAL = 80;

/** Fila que se desliza para mostrar una acción; soltar pasado el umbral la ejecuta. También funciona con el mouse. */
export function Deslizable({ children, derecha, izquierda }: Props) {
  const [x] = useState(() => new Animated.Value(0));
  const [lado, setLado] = useState<'izq' | 'der' | null>(null);
  // Los manejadores del gesto (creados una sola vez) leen siempre las acciones más recientes.
  const acciones = useRef({ derecha, izquierda });
  useEffect(() => {
    acciones.current = { derecha, izquierda };
  });

  // PanResponder guarda los manejadores y solo los llama durante el gesto, nunca al dibujar.
  // eslint-disable-next-line react-hooks/refs
  const [pan] = useState(() => {
    const nativo = Platform.OS !== 'web';
    const volver = () => Animated.spring(x, { toValue: 0, useNativeDriver: nativo, bounciness: 6 }).start(() => setLado(null));
    return PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderMove: (_, g) => {
        const { derecha: d, izquierda: i } = acciones.current;
        const dx = (g.dx < 0 && !d) || (g.dx > 0 && !i) ? 0 : Math.max(-140, Math.min(140, g.dx));
        setLado(dx < 0 ? 'der' : dx > 0 ? 'izq' : null);
        x.setValue(dx);
      },
      onPanResponderRelease: (_, g) => {
        const { derecha: d, izquierda: i } = acciones.current;
        if (g.dx <= -UMBRAL && d) d.onPress();
        else if (g.dx >= UMBRAL && i) i.onPress();
        volver();
      },
      onPanResponderTerminate: volver,
    });
  });

  const accion = lado === 'der' ? derecha : lado === 'izq' ? izquierda : undefined;
  return (
    <View className="rounded-campo overflow-hidden">
      {accion ? (
        <View className="absolute top-0 left-0 right-0 bottom-0 flex-row items-center gap-[8px] px-[20px]" style={{ backgroundColor: accion.color, justifyContent: lado === 'der' ? 'flex-end' : 'flex-start' }}>
          <Ionicons name={accion.icono} size={22} color={colores.blanco} />
          <Text className="text-white font-extrabold text-[14px]">{accion.texto}</Text>
        </View>
      ) : null}
      <Animated.View className="bg-white dark:bg-noche-superficie" style={{ transform: [{ translateX: x }] }} {...pan.panHandlers}>
        {children}
      </Animated.View>
    </View>
  );
}

/** Botones visibles con las mismas acciones, para quien no puede deslizar (accesibilidad y mouse). */
export function AccionesFila({ acciones }: { acciones: AccionDeslizar[] }) {
  return (
    <View className="flex-row gap-[4px]">
      {acciones.map((a) => (
        <Pressable key={a.texto} onPress={a.onPress} accessibilityRole="button" accessibilityLabel={a.texto} hitSlop={6} className="w-[34px] h-[34px] rounded-[17px] items-center justify-center bg-fondo dark:bg-noche-fondo">
          <Ionicons name={a.icono} size={18} color={a.color} />
        </Pressable>
      ))}
    </View>
  );
}
