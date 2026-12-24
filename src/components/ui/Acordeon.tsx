import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Animated, LayoutAnimation, Platform, UIManager, View } from 'react-native';

import { colores } from '../../ui/tokens';
import { useReducirMovimiento } from './movimiento';
import { Pulsa } from './Pulsa';
import { Text } from './Texto';

if (Platform.OS === 'android') UIManager.setLayoutAnimationEnabledExperimental?.(true);

type Props = { pregunta: string; respuesta: string; abierto?: boolean; onAlternar?: () => void };

/** Pregunta que se despliega con su respuesta; la flecha gira. Respeta «reducir movimiento». */
export function Acordeon({ pregunta, respuesta, abierto: controlado, onAlternar }: Props) {
  const reducir = useReducirMovimiento();
  const [propio, setPropio] = useState(false);
  const abierto = controlado ?? propio;
  const [giro] = useState(() => new Animated.Value(abierto ? 1 : 0));

  useEffect(() => {
    if (reducir) giro.setValue(abierto ? 1 : 0);
    else Animated.timing(giro, { toValue: abierto ? 1 : 0, duration: 220, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [abierto, reducir, giro]);

  function alternar() {
    if (!reducir && Platform.OS !== 'web') LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    if (onAlternar) onAlternar();
    else setPropio((v) => !v);
  }

  return (
    <View className="py-[4px]">
      <Pulsa onPress={alternar} accessibilityState={{ expanded: abierto }} accessibilityLabel={pregunta} className="py-[12px]">
        <View className="flex-row items-center gap-[12px]">
          <Text className="flex-1 text-[15px] font-extrabold text-tinta dark:text-noche-tinta">{pregunta}</Text>
          <Animated.View style={{ transform: [{ rotate: giro.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }) }] }}>
            <Ionicons name="chevron-down" size={20} color={colores.secundario} />
          </Animated.View>
        </View>
      </Pulsa>
      {abierto ? (
        <Animated.View style={{ opacity: giro }}>
          <Text className="text-[14px] text-gris dark:text-noche-gris leading-[21px] pb-[12px]">{respuesta}</Text>
        </Animated.View>
      ) : null}
    </View>
  );
}
