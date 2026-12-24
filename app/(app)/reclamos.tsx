import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { Aparece, Aviso, BotonRedondo, Chips, EncabezadoApp, EsqueletoLista, Hoja, OpcionHoja, Pantalla, Rejilla } from '../../src/components/ui';
import { ChipReclamo } from '../../src/components/reclamos/ChipReclamo';
import { listarReclamos } from '../../src/db/reclamos';
import { useDatos } from '../../src/hooks/useDatos';
import { fechaCorta } from '../../src/lib/fechas';
import { volver } from '../../src/lib/navegacion';
import { textoCategoria, type EstadoReclamo } from '../../src/lib/reclamos';
import { esPersonal } from '../../src/lib/roles';
import { useSesion } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { colores, espacios } from '../../src/ui/tokens';

type Filtro = 'todos' | EstadoReclamo;

export default function Reclamos() {
  const db = useSQLiteContext();
  const router = useRouter();
  const sesion = useSesion();
  const personal = sesion ? esPersonal(sesion.rol) : false;
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const [refrescando, setRefrescando] = useState(false);
  const { datos, error, recargar } = useDatos(() => listarReclamos(db, personal ? null : sesion?.cuentaId ?? -1), [db, personal, sesion?.cuentaId]);
  const lista = (datos ?? []).filter((r) => filtro === 'todos' || r.estado === filtro);
  const cuenta = (e: EstadoReclamo) => (datos ?? []).filter((r) => r.estado === e).length;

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
          titulo={personal ? 'Reclamos recibidos' : 'Mis reclamos'}
          subtitulo={datos ? `${cuenta('abierto') + cuenta('revision')} sin resolver` : 'Cargando…'}
          onAtras={() => volver(router)}
          acciones={<BotonRedondo icono="create-outline" etiqueta="Nuevo reclamo" onPress={() => router.push('/reclamo-nuevo')} />}
        />
      }
    >
      <Aparece>
        <Hoja>
          <Chips<Filtro>
            etiqueta="Estado"
            valor={filtro}
            onCambiar={setFiltro}
            opciones={[
              { valor: 'todos', texto: `Todos · ${datos?.length ?? 0}`, icono: 'albums' },
              { valor: 'abierto', texto: `Recibidos · ${cuenta('abierto')}`, icono: 'mail' },
              { valor: 'revision', texto: `En revisión · ${cuenta('revision')}`, icono: 'hourglass' },
              { valor: 'resuelto', texto: `Resueltos · ${cuenta('resuelto')}`, icono: 'checkmark-done' },
            ]}
          />
        </Hoja>
      </Aparece>
      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      ) : !datos ? (
        <EsqueletoLista />
      ) : lista.length === 0 ? (
        <Aparece indice={1}>
          <Aviso
            imagen={vacios.ayuda}
            titulo={datos.length === 0 ? 'Sin reclamos' : 'Nada en este filtro'}
            mensaje={personal ? 'Cuando un cliente o tu equipo escriba un reclamo o sugerencia, aparece aquí.' : 'Si algo no salió bien, cuéntanos y te respondemos aquí.'}
            accion={personal ? undefined : 'Escribir un reclamo'}
            iconoAccion="create-outline"
            onAccion={() => router.push('/reclamo-nuevo')}
          />
        </Aparece>
      ) : (
        <Rejilla maximo={2} separacion={espacios.m}>
          {lista.map((r, i) => (
            <Aparece key={r.id} indice={i + 1}>
              <Hoja relleno={espacios.m}>
                <View>
                  <OpcionHoja
                    icono="chatbox-ellipses"
                    texto={r.asunto}
                    detalle={`${textoCategoria(r.categoria)} · ${personal ? `${r.autor} · ` : ''}${fechaCorta(r.creado.slice(0, 10))}`}
                    variante={r.estado === 'resuelto' ? 'exito' : r.estado === 'revision' ? 'marca' : 'aviso'}
                    derecha={<ChipReclamo estado={r.estado} />}
                    onPress={() => router.push({ pathname: '/reclamo/[id]', params: { id: r.id } })}
                  />
                </View>
              </Hoja>
            </Aparece>
          ))}
        </Rejilla>
      )}
    </Pantalla>
  );
}
