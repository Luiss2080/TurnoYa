import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';

import { Text } from '../ui/Texto';
import { diaCorto, diasDeSemana, fechaConDia, fechaDiaMes, inicioSemana, sumarDias } from '../../lib/fechas';
import { useTema } from '../../ui/tema';
import { colores } from '../../ui/tokens';

type Props = {
  lunes: string;
  dia: string;
  hoy: string;
  onDia: (fecha: string) => void;
  onSemana: (lunes: string) => void;
  /** Cantidad de turnos por fecha (punto debajo del día). */
  marcas?: Map<string, number>;
  /** Días que no se pueden elegir (pasados o sin atención). */
  deshabilitado?: (fecha: string) => boolean;
};

/** Tira de la semana: flechas, «Ir a hoy» y los 7 días con su marca de carga. */
export function SelectorSemana({ lunes, dia, hoy, onDia, onSemana, marcas, deshabilitado }: Props) {
  const { c } = useTema();
  const esEsta = lunes === inicioSemana(hoy);
  return (
    <View className="gap-[12px]">
      <View className="flex-row items-center justify-between">
        <Pressable onPress={() => onSemana(sumarDias(lunes, -7))} accessibilityRole="button" accessibilityLabel="Semana anterior" className="w-[44px] h-[44px] rounded-[22px] bg-rosa-suave dark:bg-noche-suave items-center justify-center">
          <Ionicons name="chevron-back" size={20} color={c.marca} />
        </Pressable>
        <Pressable
          onPress={() => {
            onSemana(inicioSemana(hoy));
            onDia(hoy);
          }}
          accessibilityRole="button"
          accessibilityLabel="Ir a hoy"
          className="px-[16px] h-[44px] rounded-pildora border-[1.5px] border-borde-rosa dark:border-noche-borde justify-center"
        >
          <Text className="text-[13.5px] font-extrabold text-oscuro dark:text-noche-marca">{esEsta ? `${fechaDiaMes(lunes)} – ${fechaDiaMes(sumarDias(lunes, 6))}` : 'Ir a hoy'}</Text>
        </Pressable>
        <Pressable onPress={() => onSemana(sumarDias(lunes, 7))} accessibilityRole="button" accessibilityLabel="Semana siguiente" className="w-[44px] h-[44px] rounded-[22px] bg-rosa-suave dark:bg-noche-suave items-center justify-center">
          <Ionicons name="chevron-forward" size={20} color={c.marca} />
        </Pressable>
      </View>
      <View className="flex-row gap-[4px]">
        {diasDeSemana(lunes).map((f) => {
          const activo = f === dia;
          const n = marcas?.get(f) ?? 0;
          const off = deshabilitado?.(f) ?? false;
          return (
            <Pressable
              key={f}
              disabled={off}
              onPress={() => onDia(f)}
              accessibilityRole="button"
              accessibilityState={{ selected: activo, disabled: off }}
              accessibilityLabel={`${fechaConDia(f)}${marcas ? `: ${n} turnos` : ''}`}
              className={`flex-1 items-center py-[8px] rounded-campo gap-[2px] ${activo ? 'bg-secundario' : 'bg-fondo dark:bg-noche-fondo'} ${f === hoy && !activo ? 'border-[1.5px] border-primario' : ''} ${off ? 'opacity-40' : ''}`}
            >
              <Text className={`text-[11.5px] font-bold capitalize ${activo ? 'text-white' : 'text-gris dark:text-noche-gris'}`}>{diaCorto(f)}</Text>
              <Text className={`text-[18px] font-black ${activo ? 'text-white' : 'text-tinta dark:text-noche-tinta'}`}>{Number(f.slice(8))}</Text>
              <View className="h-[7px] flex-row gap-[2px]">
                {Array.from({ length: Math.min(n, 3) }, (_, i) => (
                  <View key={i} className="w-[6px] h-[6px] rounded-[3px]" style={{ backgroundColor: activo ? colores.blanco : colores.primario }} />
                ))}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
