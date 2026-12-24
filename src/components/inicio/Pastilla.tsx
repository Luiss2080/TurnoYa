import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';

import { Text } from '../ui/Texto';
import { useTema } from '../../ui/tema';
import { estilosInicio as estilos } from './estilos';

type Props = { icono: keyof typeof Ionicons.glyphMap; color: string; etiqueta: string; valor: number | string; onPress: () => void };

/** Píldora con ícono, etiqueta y contador del resumen del día. */
export function Pastilla({ icono, color, etiqueta, valor, onPress }: Props) {
  const { c } = useTema();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${etiqueta}: ${valor}`} style={({ pressed }) => [estilos.pildora, { backgroundColor: c.fondo }, pressed && { opacity: 0.8 }]}>
      <Ionicons name={icono} size={20} color={color} />
      <View>
        <Text className="text-[12px] text-gris dark:text-noche-gris">{etiqueta}</Text>
        <Text className="text-[15px] font-extrabold text-tinta dark:text-noche-tinta">{valor}</Text>
      </View>
    </Pressable>
  );
}
