import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { Aparece, Aviso, BotonRedondo, Chips, EncabezadoApp, EsqueletoLista, Hoja, Pantalla, Separador } from '../ui';
import { listarTurnos } from '../../db/turnos';
import { useDatos } from '../../hooks/useDatos';
import { estaAbierto, ahoraMomento } from '../../lib/turnos';
import { filtroCliente, useSesion } from '../../lib/sesion';
import { vacios } from '../../ui/imagenes';
import { espacios } from '../../ui/tokens';
import { FilaTurno } from './FilaTurno';

type Filtro = 'proximos' | 'pasados' | 'cancelados';

/** «Mis turnos» del cliente: próximos, pasados y cancelados. */
export function MisTurnos() {
  const db = useSQLiteContext();
  const router = useRouter();
  const sesion = useSesion();
  const cliente = filtroCliente(sesion) ?? -1;
  const [filtro, setFiltro] = useState<Filtro>('proximos');
  const { datos, error, recargar } = useDatos(() => listarTurnos(db, { clienteId: cliente }), [db, cliente]);
  const ahora = ahoraMomento();
  const lista = (datos ?? []).filter((t) =>
    filtro === 'cancelados' ? t.estado === 'cancelado' : filtro === 'proximos' ? estaAbierto(t.estado) && t.fin >= ahora : t.estado !== 'cancelado' && !(estaAbierto(t.estado) && t.fin >= ahora),
  );
  if (filtro !== 'proximos') lista.reverse();

  return (
    <Pantalla conBarraInferior encabezado={<EncabezadoApp titulo="Mis turnos" subtitulo="Reserva, cambia o cancela" acciones={<BotonRedondo icono="add" etiqueta="Reservar" onPress={() => router.push('/turno-nuevo')} />} />}>
      <Aparece>
        <Hoja>
          <Chips<Filtro>
            etiqueta="Mostrar"
            valor={filtro}
            onCambiar={setFiltro}
            opciones={[
              { valor: 'proximos', texto: 'Próximos', icono: 'calendar' },
              { valor: 'pasados', texto: 'Pasados', icono: 'time' },
              { valor: 'cancelados', texto: 'Cancelados', icono: 'close-circle' },
            ]}
          />
        </Hoja>
      </Aparece>
      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <EsqueletoLista />
      ) : lista.length === 0 ? (
        <Aparece indice={1}>
          <Aviso
            imagen={vacios.agenda}
            titulo={filtro === 'proximos' ? 'Sin turnos reservados' : 'Nada por aquí'}
            mensaje={filtro === 'proximos' ? 'Elige servicio, profesional y una hora libre.' : 'Cuando tengas turnos, los verás en esta lista.'}
            accion={filtro === 'proximos' ? 'Reservar' : undefined}
            onAccion={() => router.push('/turno-nuevo')}
          />
        </Aparece>
      ) : (
        <Aparece indice={1}>
          <Hoja relleno={espacios.m}>
            {lista.map((t, i) => (
              <View key={t.id}>
                {i > 0 ? <Separador /> : null}
                <FilaTurno t={t} conFecha sinCliente onPress={() => router.push({ pathname: '/turno/[id]', params: { id: t.id } })} />
              </View>
            ))}
          </Hoja>
        </Aparece>
      )}
    </Pantalla>
  );
}
