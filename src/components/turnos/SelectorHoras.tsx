import { View } from 'react-native';

import { Pulsa } from '../ui';
import { Text } from '../ui/Texto';

type Props = { horas: string[]; valor: string; onCambiar: (hora: string) => void };

/** Grilla de horas libres en píldoras; la elegida queda marcada. */
export function SelectorHoras({ horas, valor, onCambiar }: Props) {
  return (
    <View className="flex-row flex-wrap gap-[8px]">
      {horas.map((h) => {
        const activa = h === valor;
        return (
          <Pulsa
            key={h}
            onPress={() => onCambiar(h)}
            accessibilityLabel={`Hora ${h}`}
            accessibilityState={{ selected: activa }}
            className={`min-w-[76px] h-[44px] px-[12px] rounded-pildora items-center justify-center border-[1.5px] ${activa ? 'bg-secundario border-secundario' : 'bg-white dark:bg-noche-superficie border-borde-rosa dark:border-noche-borde'}`}
          >
            <Text className={`text-[14.5px] font-extrabold ${activa ? 'text-white' : 'text-oscuro dark:text-noche-marca'}`}>{h}</Text>
          </Pulsa>
        );
      })}
    </View>
  );
}
