import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { Aparece, Aviso, Contador, Hoja, Separador, TituloSeccion } from '../ui';
import { Text } from '../ui/Texto';
import { formatearMontoCorto } from '../../lib/format';
import { tasaAusencias } from '../../lib/estadisticas';
import { vacios } from '../../ui/imagenes';
import { espacios } from '../../ui/tokens';
import type { Turno } from '../../db/tipos';
import { FilaTurno } from './FilaTurno';

/** Historial del cliente: totales (visitas, gastado, ausencias) y todos sus turnos, del más nuevo al más viejo. */
export function HistorialCliente({ turnos, sinCliente, indice = 1 }: { turnos: Turno[]; sinCliente?: boolean; indice?: number }) {
  const router = useRouter();
  const atendidos = turnos.filter((t) => t.estado === 'atendido');
  const gastado = atendidos.reduce((s, t) => s + t.pagado, 0);
  const lista = [...turnos].sort((a, b) => b.inicio.localeCompare(a.inicio));
  return (
    <>
      <Aparece indice={indice}>
        <View className="flex-row gap-[10px]">
          {[
            { t: 'Visitas', v: atendidos.length, f: (n: number) => String(Math.round(n)) },
            { t: 'Gastado', v: gastado, f: formatearMontoCorto },
            { t: 'Ausencias', v: tasaAusencias(turnos), f: (n: number) => `${Math.round(n)} %` },
          ].map((x) => (
            <Hoja key={x.t} relleno={espacios.m} style={{ flex: 1 }}>
              <Text className="text-[12px] text-gris dark:text-noche-gris">{x.t}</Text>
              <Contador valor={x.v} formato={x.f} style={{ fontSize: 20, fontWeight: '900' }} />
            </Hoja>
          ))}
        </View>
      </Aparece>
      <Aparece indice={indice + 1}>
        <TituloSeccion titulo="Turnos" subtitulo="Del más reciente al más antiguo" icono="time" />
      </Aparece>
      <Aparece indice={indice + 1}>
        <Hoja relleno={espacios.m}>
          {lista.length === 0 ? (
            <Aviso plano imagen={vacios.historial} titulo="Todavía no hay registros" mensaje="Aquí se verán las visitas, cambios y cancelaciones." />
          ) : (
            lista.slice(0, 60).map((t, i) => (
              <View key={t.id}>
                {i > 0 ? <Separador /> : null}
                <FilaTurno t={t} conFecha sinCliente={sinCliente} onPress={() => router.push({ pathname: '/turno/[id]', params: { id: t.id } })} />
              </View>
            ))
          )}
        </Hoja>
      </Aparece>
    </>
  );
}
