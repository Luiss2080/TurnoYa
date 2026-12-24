import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { Aparece, Aviso, Hoja, Separador, TituloSeccion } from '../ui';
import { Text } from '../ui/Texto';
import { ocupacion, type Tramo } from '../../lib/agenda';
import { cantidad } from '../../lib/format';
import { vacios } from '../../ui/imagenes';
import { espacios } from '../../ui/tokens';
import type { Profesional, Turno } from '../../db/tipos';
import { FilaTurno } from './FilaTurno';

type Props = { turnos: Turno[]; profesionales: Profesional[]; tramos: (p: number) => Tramo[]; onNuevo?: () => void };

/** Vista Día: un bloque por profesional con su ocupación y sus turnos ordenados (nunca se cruzan, RP-01). */
export function AgendaDia({ turnos, profesionales, tramos, onNuevo }: Props) {
  const router = useRouter();
  if (turnos.length === 0) {
    return (
      <Aparece indice={2}>
        <Aviso imagen={vacios.agenda} titulo="Día libre" mensaje="No hay turnos para este día." accion={onNuevo ? 'Dar un turno' : undefined} iconoAccion="add-circle-outline" onAccion={onNuevo} />
      </Aparece>
    );
  }
  const grupos = profesionales.map((p) => ({ p, lista: turnos.filter((t) => t.profesional_id === p.id) })).filter((g) => g.lista.length);
  return (
    <>
      {grupos.map(({ p, lista }, gi) => {
        const ocup = ocupacion(lista, tramos(p.id));
        return (
          <View key={p.id} style={{ gap: espacios.m }}>
            <Aparece indice={2 + gi}>
              <TituloSeccion titulo={p.nombre} subtitulo={`${cantidad(lista.filter((t) => t.estado !== 'cancelado').length, 'turno')} · ${ocup}% ocupado`} icono="person" />
            </Aparece>
            <Aparece indice={2 + gi}>
              <Hoja relleno={espacios.m}>
                <View className="h-[6px] rounded-pildora bg-rosa-suave dark:bg-noche-suave overflow-hidden mb-[6px]" accessibilityLabel={`Ocupación ${ocup}%`}>
                  <View className="h-full rounded-pildora" style={{ width: `${ocup}%`, backgroundColor: p.color }} />
                </View>
                {lista.map((t, i) => (
                  <View key={t.id}>
                    {i > 0 ? <Separador /> : null}
                    <FilaTurno t={t} onPress={() => router.push({ pathname: '/turno/[id]', params: { id: t.id } })} />
                  </View>
                ))}
              </Hoja>
            </Aparece>
          </View>
        );
      })}
      <Text className="text-center text-[12px] text-gris dark:text-noche-gris">Cada profesional tiene su propia agenda: dos pueden atender a la misma hora.</Text>
    </>
  );
}
