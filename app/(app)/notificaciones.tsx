import { Ionicons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { AccionesFila, Aparece, Aviso, BotonRedondo, Chips, Deslizable, EncabezadoApp, EsqueletoLista, Hoja, Pantalla, Pulsa, Separador, TituloSeccion, useDialogos, VerMas } from '../../src/components/ui';
import { destinatarios, listarAvisos, marcarLeido, marcarTodosLeidos, ocultarAviso, restaurarAviso, sincronizarAvisos, type Aviso as AvisoApp } from '../../src/db/avisos';
import { useDatos } from '../../src/hooks/useDatos';
import { useTanda } from '../../src/hooks/useTanda';
import { hoyISO, sumarDias } from '../../src/lib/fechas';
import { agruparPorFecha } from '../../src/lib/historial';
import { volver } from '../../src/lib/navegacion';
import { usePreferencias } from '../../src/lib/preferencias';
import { useSesion } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { colores, espacios } from '../../src/ui/tokens';
import { Text } from '../../src/components/ui/Texto';

type Filtro = 'todos' | 'no-leidos' | 'turno' | 'cancelacion' | 'reclamo';

const ICONOS: Record<string, keyof typeof Ionicons.glyphMap> = { turno: 'calendar', cancelacion: 'sparkles', reclamo: 'chatbox-ellipses' };

export default function Notificaciones() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const { avisosApp } = usePreferencias();
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const [refrescando, setRefrescando] = useState(false);
  const para = sesion ? destinatarios(sesion) : [];
  const hoy = hoyISO();

  const { datos, error, recargar } = useDatos(async () => {
    if (avisosApp) await sincronizarAvisos(db, hoy);
    return listarAvisos(db, para);
  }, [db, para.join(), avisosApp, hoy]);

  const lista = (datos ?? []).filter((a) => (filtro === 'todos' ? true : filtro === 'no-leidos' ? a.leido === 0 : a.tipo === filtro));
  const noLeidos = (datos ?? []).filter((a) => a.leido === 0).length;
  const { visibles: enPantalla, quedan, verMas } = useTanda(lista, filtro);
  const grupos = agruparPorFecha(enPantalla.map((a) => ({ ...a, fecha: a.creado.slice(0, 10) })), hoy, sumarDias(hoy, -1), (a) => a.fecha);

  async function abrir(a: AvisoApp) {
    if (!a.leido) await marcarLeido(db, a.id);
    if (a.ruta) router.push(a.ruta as Href);
    else recargar();
  }

  async function alternarLeido(a: AvisoApp) {
    await marcarLeido(db, a.id, !a.leido);
    dialogos.toast(a.leido ? 'Marcado como no leído' : 'Marcado como leído', { tipo: 'info' });
    recargar();
  }

  async function quitar(a: AvisoApp) {
    const previo = await ocultarAviso(db, a.id);
    recargar();
    dialogos.toast('Aviso borrado', {
      accion: 'Deshacer',
      onAccion: async () => {
        await restaurarAviso(db, a.id, previo);
        recargar();
      },
    });
  }

  async function todos() {
    await marcarTodosLeidos(db, para);
    dialogos.toast('Todos los avisos quedaron leídos');
    recargar();
  }

  function opciones() {
    dialogos.opciones('Avisos', [
      { icono: 'checkmark-done', texto: 'Marcar todos como leídos', detalle: noLeidos ? `${noLeidos} sin leer` : 'No hay avisos sin leer', onPress: todos },
      { icono: 'options', texto: 'Preferencias de avisos', detalle: 'Activar o apagar los avisos dentro de la app', onPress: () => router.push('/preferencias') },
    ]);
  }

  return (
    <Pantalla
      refreshControl={
        <RefreshControl
          refreshing={refrescando}
          tintColor={colores.secundario}
          colors={[colores.secundario]}
          onRefresh={async () => {
            setRefrescando(true);
            await recargar();
            setRefrescando(false);
          }}
        />
      }
      encabezado={
        <EncabezadoApp
          titulo="Avisos"
          subtitulo={datos ? (noLeidos ? `${noLeidos} sin leer` : 'Estás al día') : 'Cargando…'}
          onAtras={() => volver(router)}
          acciones={
            <>
              <BotonRedondo icono="checkmark-done" etiqueta="Marcar todos como leídos" onPress={todos} />
              <BotonRedondo icono="ellipsis-horizontal" etiqueta="Más opciones" onPress={opciones} />
            </>
          }
        />
      }
    >
      <Aparece>
        <Hoja>
          <Chips<Filtro>
            etiqueta="Filtrar avisos"
            valor={filtro}
            onCambiar={setFiltro}
            opciones={[
              { valor: 'todos', texto: 'Todos', icono: 'albums' },
              { valor: 'no-leidos', texto: `Sin leer${noLeidos ? ` (${noLeidos})` : ''}`, icono: 'mail-unread' },
                            { valor: 'turno', texto: 'Turnos', icono: 'calendar' },
                            { valor: 'cancelacion', texto: 'Huecos', icono: 'sparkles' },
              { valor: 'reclamo', texto: 'Reclamos', icono: 'chatbox-ellipses' },
            ]}
          />
        </Hoja>
      </Aparece>

      {!avisosApp ? (
        <Aparece indice={1}>
          <Aviso icono="notifications-off" titulo="Avisos apagados" mensaje="Encendiste el silencio en Preferencias: no se agregan avisos nuevos." accion="Ir a Preferencias" iconoAccion="options" onAccion={() => router.push('/preferencias')} />
        </Aparece>
      ) : null}

      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      ) : !datos ? (
        <EsqueletoLista filas={5} />
      ) : lista.length === 0 ? (
        <Aparece indice={1}>
          <Aviso imagen={vacios.notificaciones} titulo={filtro === 'todos' ? 'Sin avisos' : 'Nada en este filtro'} mensaje="Aquí vas a ver los turnos de mañana, las reservas nuevas, las cancelaciones y las respuestas a tus reclamos." />
        </Aparece>
      ) : (
        grupos.map((g, gi) => (
          <View key={g.fecha} style={{ gap: espacios.s }}>
            <Aparece indice={gi + 1}>
              <TituloSeccion titulo={g.titulo} subtitulo={`${g.items.length} ${g.items.length === 1 ? 'aviso' : 'avisos'}`} />
            </Aparece>
            <Aparece indice={gi + 2}>
              <Hoja relleno={espacios.s}>
                {g.items.map((a, i) => (
                  <View key={a.id}>
                    {i > 0 ? <Separador /> : null}
                    <Deslizable
                      izquierda={{ icono: a.leido ? 'mail-unread' : 'mail-open', texto: a.leido ? 'No leído' : 'Leído', color: colores.secundario, onPress: () => alternarLeido(a) }}
                      derecha={{ icono: 'trash', texto: 'Borrar', color: colores.peligro, onPress: () => quitar(a) }}
                    >
                      <FilaAviso a={a} onPress={() => abrir(a)} onLeido={() => alternarLeido(a)} onBorrar={() => quitar(a)} />
                    </Deslizable>
                  </View>
                ))}
              </Hoja>
            </Aparece>
          </View>
        ))
      )}
      <VerMas quedan={quedan} onPress={verMas} cosa="avisos" />
      {datos && lista.length > 0 ? <Text className="text-center text-[12px] text-gris dark:text-noche-gris">Desliza un aviso a la derecha para marcarlo y a la izquierda para borrarlo.</Text> : null}
    </Pantalla>
  );
}

function FilaAviso({ a, onPress, onLeido, onBorrar }: { a: AvisoApp; onPress: () => void; onLeido: () => void; onBorrar: () => void }) {
  const hora = new Date(a.creado);
  return (
    <View className="flex-row items-center gap-[12px] pr-[4px]">
      <Pulsa onPress={onPress} accessibilityLabel={`${a.leido ? '' : 'Sin leer. '}${a.titulo}. ${a.mensaje}`} className="flex-1 py-[12px] px-[8px]">
        <View className="flex-row items-center gap-[12px] pr-[4px]">
        <View className={`w-[42px] h-[42px] rounded-icono items-center justify-center ${!a.leido ? 'bg-secundario' : 'bg-fondo dark:bg-noche-fondo'}`}>
          <Ionicons name={ICONOS[a.tipo] ?? 'notifications'} size={20} color={a.leido ? colores.gris : colores.blanco} />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text className="text-[15px] font-bold text-tinta dark:text-noche-tinta" style={!a.leido && { fontWeight: '900' }} numberOfLines={2}>
            {a.titulo}
          </Text>
          <Text className="text-[13px] text-gris dark:text-noche-gris mt-[2px]" numberOfLines={2}>
            {a.mensaje}
          </Text>
          <Text className="text-[11.5px] text-gris dark:text-noche-gris mt-[3px]">{`${String(hora.getHours()).padStart(2, '0')}:${String(hora.getMinutes()).padStart(2, '0')}`}</Text>
        </View>
          {!a.leido ? <View className="w-[10px] h-[10px] rounded-[5px] bg-acento" /> : null}
        </View>
      </Pulsa>
      <AccionesFila
          acciones={[
            { icono: a.leido ? 'mail-unread-outline' : 'mail-open-outline', texto: a.leido ? 'Marcar como no leído' : 'Marcar como leído', color: colores.secundario, onPress: onLeido },
            { icono: 'trash-outline', texto: 'Borrar aviso', color: colores.peligro, onPress: onBorrar },
          ]}
      />
    </View>
  );
}
