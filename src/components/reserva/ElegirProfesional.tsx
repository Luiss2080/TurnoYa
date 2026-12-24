import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { Pulsa } from '../ui';
import { Text } from '../ui/Texto';
import { colores } from '../../ui/tokens';
import type { Profesional } from '../../db/tipos';

type Props = { profesionales: Profesional[]; valor: number | null; onCambiar: (id: number) => void; favoritos?: Set<number> };

/** Tarjetas de profesionales (con su color de agenda); los favoritos van primero con estrella. */
export function ElegirProfesional({ profesionales, valor, onCambiar, favoritos }: Props) {
  const lista = [...profesionales].sort((a, b) => Number(favoritos?.has(b.id) ?? 0) - Number(favoritos?.has(a.id) ?? 0));
  return (
    <View className="flex-row flex-wrap gap-[8px]">
      {lista.map((p) => {
        const activo = p.id === valor;
        return (
          <Pulsa
            key={p.id}
            onPress={() => onCambiar(p.id)}
            accessibilityLabel={`${p.nombre}, ${p.especialidad ?? 'profesional'}`}
            accessibilityState={{ selected: activo }}
            className={`grow basis-[150px] rounded-boton border-[1.5px] p-[10px] ${activo ? 'border-secundario bg-rosa-suave dark:bg-noche-suave' : 'border-linea dark:border-noche-linea bg-white dark:bg-noche-superficie'}`}
          >
            <View className="flex-row items-center gap-[10px]">
              <View className="w-[40px] h-[40px] rounded-[20px] items-center justify-center" style={{ backgroundColor: p.color }}>
                <Ionicons name={activo ? 'checkmark' : 'person'} size={20} color={colores.blanco} />
              </View>
              <View className="flex-1">
                <Text className="text-[14.5px] font-extrabold text-tinta dark:text-noche-tinta" numberOfLines={1}>
                  {p.nombre}
                </Text>
                <Text className="text-[12px] text-gris dark:text-noche-gris" numberOfLines={1}>
                  {p.especialidad ?? 'Profesional'}
                </Text>
              </View>
              {favoritos?.has(p.id) ? <Ionicons name="star" size={16} color={colores.aviso} /> : null}
            </View>
          </Pulsa>
        );
      })}
    </View>
  );
}
