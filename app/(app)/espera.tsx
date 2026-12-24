import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { Aparece, Aviso, BotonRedondo, Chip, Chips, Deslizable, EncabezadoApp, EsqueletoLista, Hoja, OpcionHoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../../src/components/ui';
import { listarEspera, retirarDeEspera, volverAEspera } from '../../src/db/espera';
import { listarTurnos } from '../../src/db/turnos';
import { useDatos } from '../../src/hooks/useDatos';
import { partes } from '../../src/lib/agenda';
import { textoEstadoEspera, textoFranja } from '../../src/lib/espera';
import { fechaCorta, hoyISO, sumarDias } from '../../src/lib/fechas';
import { ahoraMomento } from '../../src/lib/turnos';
import { filtroCliente, useSesion } from '../../src/lib/sesion';
import { volver } from '../../src/lib/navegacion';
import { vacios } from '../../src/ui/imagenes';
import { colores, espacios } from '../../src/ui/tokens';

type Filtro = 'activas' | 'todas';

/** Lista de espera por orden de llegada (HU-04) y huecos cancelados para ofrecer (HU-05). */
export default function Espera() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const cliente = filtroCliente(sesion);
  const [filtro, setFiltro] = useState<Filtro>('activas');
  const hoy = hoyISO();
  const { datos, error, recargar } = useDatos(async () => {
    const [lista, cancelados] = await Promise.all([
      listarEspera(db, filtro === 'activas', cliente),
      cliente === null ? listarTurnos(db, { desde: hoy, hasta: sumarDias(hoy, 30), estados: ['cancelado'] }) : Promise.resolve([]),
    ]);
    return { lista, huecos: cancelados.filter((t) => t.inicio > ahoraMomento()) };
  }, [db, filtro, cliente, hoy]);

  async function retirar(id: number, nombre: string) {
    await retirarDeEspera(db, id);
    dialogos.toast(`${nombre} salió de la lista`, { accion: 'Deshacer', onAccion: async () => { await volverAEspera(db, id); recargar(); } });
    recargar();
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Lista de espera" subtitulo="Por orden de llegada" onAtras={() => volver(router)} acciones={<BotonRedondo icono="person-add-outline" etiqueta="Anotar en la lista" onPress={() => router.push('/espera-nueva')} />} />}>
      <Aparece>
        <Hoja>
          <Chips<Filtro> etiqueta="Mostrar" valor={filtro} onCambiar={setFiltro} opciones={[{ valor: 'activas', texto: 'Esperando', icono: 'hourglass' }, { valor: 'todas', texto: 'Todas', icono: 'list' }]} />
        </Hoja>
      </Aparece>
      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <EsqueletoLista />
      ) : (
        <>
          {datos.huecos.length ? (
            <>
              <Aparece indice={1}>
                <TituloSeccion titulo="Huecos liberados" subtitulo="Turnos cancelados que todavía se pueden llenar" icono="sparkles" />
              </Aparece>
              <Aparece indice={1}>
                <Hoja relleno={espacios.m}>
                  {datos.huecos.map((t, i) => (
                    <View key={t.id}>
                      {i > 0 ? <Separador /> : null}
                      <OpcionHoja icono="sparkles" variante="acento" texto={`${fechaCorta(partes(t.inicio).fecha)} ${partes(t.inicio).hora} · ${t.servicio}`} detalle={`Con ${t.profesional} · Ofrecer a la lista`} onPress={() => router.push({ pathname: '/oferta/[id]', params: { id: t.id } })} />
                    </View>
                  ))}
                </Hoja>
              </Aparece>
            </>
          ) : null}
          <Aparece indice={2}>
            <TituloSeccion titulo="Personas esperando" subtitulo="Desliza para retirar a alguien" icono="hourglass" />
          </Aparece>
          {datos.lista.length === 0 ? (
            <Aparece indice={2}>
              <Aviso imagen={vacios.espera} titulo="Todavía no hay registros" mensaje="Anota a quien no consiguió horario: cuando se libere un hueco, la app te lo propone." accion="Anotar a alguien" iconoAccion="person-add-outline" onAccion={() => router.push('/espera-nueva')} />
            </Aparece>
          ) : (
            <Aparece indice={2}>
              <Hoja relleno={espacios.m}>
                {datos.lista.map((e, i) => (
                  <View key={e.id}>
                    {i > 0 ? <Separador /> : null}
                    <Deslizable derecha={e.estado === 'esperando' || e.estado === 'ofertado' ? { icono: 'exit-outline', texto: 'Retirar', color: colores.peligro, onPress: () => retirar(e.id, e.cliente) } : undefined}>
                      <OpcionHoja
                        icono="person"
                        texto={`${i + 1}. ${e.cliente}`}
                        detalle={`${e.servicio} · ${textoFranja(e.franja)} · ${fechaCorta(e.desde)} al ${fechaCorta(e.hasta)}${e.profesional ? ` · con ${e.profesional}` : ''}`}
                        derecha={<Chip texto={textoEstadoEspera(e.estado)} tono={e.estado === 'ofertado' ? 'info' : e.estado === 'agendado' ? 'exito' : e.estado === 'retirado' ? 'neutro' : 'aviso'} />}
                        onPress={cliente === null ? () => router.push({ pathname: '/turno-nuevo', params: { servicio: e.servicio_id, cliente: e.cliente_id, fecha: e.desde < hoy ? hoy : e.desde } }) : undefined}
                      />
                    </Deslizable>
                  </View>
                ))}
              </Hoja>
            </Aparece>
          )}
        </>
      )}
    </Pantalla>
  );
}
