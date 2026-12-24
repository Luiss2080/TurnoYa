import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { colores } from '../../ui/tokens';
import { Pulsa } from './Pulsa';
import { Text } from './Texto';

export type OpcionChip<T extends string> = { valor: T; texto: string; icono?: keyof typeof Ionicons.glyphMap };

type Props<T extends string> = {
  opciones: OpcionChip<T>[];
  /** Opción elegida; null si ninguna. */
  valor: T | null;
  onCambiar: (valor: T) => void;
  etiqueta?: string;
};

/** Fila de chips para elegir una opción (filtros, métodos, períodos). Pasa de línea si no cabe. */
export function Chips<T extends string>({ opciones, valor, onCambiar, etiqueta }: Props<T>) {
  return (
    <View className="flex-row flex-wrap gap-[8px]" accessibilityRole="radiogroup" accessibilityLabel={etiqueta}>
      {opciones.map((o) => {
        const activo = o.valor === valor;
        return (
          <Pulsa
            key={o.valor}
            accessibilityRole="radio"
            accessibilityState={{ selected: activo }}
            accessibilityLabel={o.texto}
            onPress={() => onCambiar(o.valor)}
            className={`min-h-[38px] px-[14px] rounded-pildora border-[1.5px] justify-center ${activo ? 'bg-secundario border-secundario' : 'bg-white dark:bg-noche-superficie border-linea dark:border-noche-linea'}`}
          >
            <View className="flex-row items-center gap-[6px]">
              {o.icono ? <Ionicons name={o.icono} size={15} color={activo ? colores.blanco : colores.secundario} /> : null}
              <Text className={`text-[13.5px] font-bold ${activo ? 'text-white' : 'text-tinta dark:text-noche-tinta'}`}>{o.texto}</Text>
            </View>
          </Pulsa>
        );
      })}
    </View>
  );
}
