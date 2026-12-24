import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { HistorialCliente } from '../../../src/components/turnos';
import { Aparece, Aviso, BotonRedondo, Buscador, Chips, EncabezadoApp, EsqueletoLista, Hoja, OpcionHoja, Pantalla, Separador, VerMas } from '../../../src/components/ui';
import { listarClientes } from '../../../src/db/catalogo';
import { listarTurnos } from '../../../src/db/turnos';
import { useDatos } from '../../../src/hooks/useDatos';
import { useTanda } from '../../../src/hooks/useTanda';
import { fechaCorta } from '../../../src/lib/fechas';
import { cantidad } from '../../../src/lib/format';
import { coincide } from '../../../src/lib/texto';
import { filtroCliente, useSesion } from '../../../src/lib/sesion';
import { vacios } from '../../../src/ui/imagenes';
import { espacios } from '../../../src/ui/tokens';

type Orden = 'nombre' | 'reciente' | 'frecuentes';

export default function Clientes() {
  const sesion = useSesion();
  return sesion?.rol === 'cliente' ? <MiHistorial /> : <ListaClientes />;
}

/** El cliente ve su propio historial de turnos. */
function MiHistorial() {
  const db = useSQLiteContext();
  const id = filtroCliente(useSesion()) ?? -1;
  const { datos } = useDatos(() => listarTurnos(db, { clienteId: id }), [db, id]);
  return <Pantalla conBarraInferior encabezado={<EncabezadoApp titulo="Mi historial" subtitulo="Tus visitas, cambios y pagos" />}>{!datos ? <EsqueletoLista /> : <HistorialCliente turnos={datos} sinCliente indice={0} />}</Pantalla>;
}

function ListaClientes() {
  const db = useSQLiteContext();
  const router = useRouter();
  const [busqueda, setBusqueda] = useState('');
  const [orden, setOrden] = useState<Orden>('nombre');
  const { datos, error, recargar } = useDatos(() => listarClientes(db), [db]);
  const lista = (datos ?? [])
    .filter((c) => coincide(busqueda, c.nombre, c.telefono))
    .sort((a, b) => (orden === 'reciente' ? (b.ultimo ?? '').localeCompare(a.ultimo ?? '') : orden === 'frecuentes' ? b.turnos - a.turnos : 0));
  const { visibles, quedan, verMas } = useTanda(lista, `${busqueda}|${orden}`);

  return (
    <Pantalla conBarraInferior encabezado={<EncabezadoApp titulo="Clientes" subtitulo={datos ? cantidad(datos.length, 'cliente') : undefined} acciones={<BotonRedondo icono="person-add-outline" etiqueta="Cliente nuevo" onPress={() => router.push('/cliente-form')} />} />}>
      <Aparece>
        <Hoja style={{ gap: espacios.m }}>
          <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar por nombre o teléfono" />
          <Chips<Orden> etiqueta="Ordenar" valor={orden} onCambiar={setOrden} opciones={[{ valor: 'nombre', texto: 'A-Z', icono: 'text' }, { valor: 'reciente', texto: 'Recientes', icono: 'time' }, { valor: 'frecuentes', texto: 'Frecuentes', icono: 'repeat' }]} />
        </Hoja>
      </Aparece>
      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <EsqueletoLista />
      ) : lista.length === 0 ? (
        <Aparece indice={1}>
          <Aviso imagen={busqueda ? vacios.busqueda : vacios.clientes} titulo={busqueda ? 'Sin resultados' : 'Todavía no hay registros'} mensaje={busqueda ? 'Prueba con otro nombre o número.' : 'Los clientes se crean al dar un turno o desde aquí.'} accion={busqueda ? undefined : 'Agregar cliente'} onAccion={() => router.push('/cliente-form')} />
        </Aparece>
      ) : (
        <Aparece indice={1}>
          <Hoja relleno={espacios.m}>
            {visibles.map((c, i) => (
              <View key={c.id}>
                {i > 0 ? <Separador /> : null}
                <OpcionHoja icono="person" texto={c.nombre} detalle={`${c.telefono ?? 'Sin teléfono'} · ${cantidad(c.turnos, 'turno')}${c.ultimo ? ` · último ${fechaCorta(c.ultimo.slice(0, 10))}` : ''}${c.ausencias ? ` · ${cantidad(c.ausencias, 'ausencia')}` : ''}`} onPress={() => router.push({ pathname: '/cliente/[id]', params: { id: c.id } })} />
              </View>
            ))}
            <VerMas quedan={quedan} onPress={verMas} />
          </Hoja>
        </Aparece>
      )}
    </Pantalla>
  );
}
