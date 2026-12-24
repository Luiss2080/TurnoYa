import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { Aparece, Hoja, Pulsa, Rejilla } from '../ui';
import { Text } from '../ui/Texto';
import { partes } from '../../lib/agenda';
import { diasDeSemana, fechaConDia } from '../../lib/fechas';
import { cantidad } from '../../lib/format';
import { espacios } from '../../ui/tokens';
import type { Turno } from '../../db/tipos';

type Props = { lunes: string; hoy: string; turnos: Turno[]; onDia: (fecha: string) => void };

/** Vista Semana: una tarjeta por día con sus turnos en una línea cada uno; tocar el día abre la vista Día. */
export function AgendaSemana({ lunes, hoy, turnos, onDia }: Props) {
  const router = useRouter();
  return (
    <Aparece indice={2}>
      <Rejilla separacion={espacios.m}>
        {diasDeSemana(lunes).map((f) => {
          const lista = turnos.filter((t) => t.inicio.startsWith(f) && t.estado !== 'cancelado');
          return (
            <Hoja key={f} relleno={espacios.m}>
              <Pulsa onPress={() => onDia(f)} accessibilityLabel={`Ver el ${fechaConDia(f)}`} className="flex-row items-center justify-between mb-[4px]">
                <Text className={`text-[15px] font-extrabold capitalize ${f === hoy ? 'text-secundario dark:text-noche-marca' : 'text-tinta dark:text-noche-tinta'}`}>{fechaConDia(f)}</Text>
                <Text className="text-[12.5px] font-bold text-gris dark:text-noche-gris">{cantidad(lista.length, 'turno')}</Text>
              </Pulsa>
              {lista.length === 0 ? (
                <Text className="text-[13px] text-gris dark:text-noche-gris py-[6px]">Sin turnos</Text>
              ) : (
                lista.slice(0, 6).map((t) => (
                  <Pulsa key={t.id} onPress={() => router.push({ pathname: '/turno/[id]', params: { id: t.id } })} accessibilityLabel={`${partes(t.inicio).hora} ${t.cliente}`} className="flex-row items-center gap-[8px] py-[6px] min-h-[36px]">
                    <View className="w-[4px] h-[22px] rounded-[2px]" style={{ backgroundColor: t.color }} />
                    <Text className="text-[13.5px] font-extrabold text-tinta dark:text-noche-tinta w-[46px]">{partes(t.inicio).hora}</Text>
                    <Text className="text-[13.5px] text-tinta dark:text-noche-tinta flex-1" numberOfLines={1}>
                      {t.cliente} · {t.servicio}
                    </Text>
                  </Pulsa>
                ))
              )}
              {lista.length > 6 ? <Text className="text-[12.5px] font-bold text-oscuro dark:text-noche-marca mt-[4px]">y {lista.length - 6} más</Text> : null}
            </Hoja>
          );
        })}
      </Rejilla>
    </Aparece>
  );
}
