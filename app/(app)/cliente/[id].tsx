import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Linking } from 'react-native';

import { HistorialCliente } from '../../../src/components/turnos';
import { Aparece, Aviso, Avatar, BotonContorno, BotonRedondo, EncabezadoApp, EsqueletoLista, FilaDato, Hoja, Pantalla, useDialogos } from '../../../src/components/ui';
import { borrarCliente, obtenerCliente } from '../../../src/db/catalogo';
import { quitarAccesosDeFicha } from '../../../src/db/cuentas';
import { listarTurnos } from '../../../src/db/turnos';
import { useDatos } from '../../../src/hooks/useDatos';
import { fechaCorta } from '../../../src/lib/fechas';
import { telefonoWhatsApp } from '../../../src/lib/mensajes';
import { volver } from '../../../src/lib/navegacion';
import { usePermiso, useSesion } from '../../../src/lib/sesion';
import { vacios } from '../../../src/ui/imagenes';
import { espacios } from '../../../src/ui/tokens';

/** Ficha e historial del cliente (visitas, gastado, ausencias) con acciones. */
export default function FichaCliente() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const puedeBorrar = usePermiso('borrar');
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const { datos, error, recargar } = useDatos(async () => ({ c: await obtenerCliente(db, id), turnos: await listarTurnos(db, { clienteId: id }) }), [db, id]);
  const c = datos?.c;

  async function borrar() {
    if (!c) return;
    const ok = await dialogos.confirmar({ titulo: `¿Borrar a ${c.nombre}?`, mensaje: '¿Seguro que quieres borrarlo? Esta acción no se puede deshacer: se borran sus turnos, pagos, lugar en la lista de espera e historial.', peligro: true, textoAceptar: 'Borrar' });
    if (!ok) return;
    await borrarCliente(db, id);
    if (sesion) await quitarAccesosDeFicha(sesion.base, 'cliente', id).catch(() => 0);
    dialogos.toast('Cliente borrado');
    volver(router, '/clientes');
  }

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo={c?.nombre ?? 'Cliente'}
          subtitulo={c?.telefono ?? undefined}
          izquierda={c ? <Avatar nombre={c.nombre} tamano={48} claro /> : undefined}
          onAtras={() => volver(router, '/clientes')}
          acciones={
            c ? (
              <>
                <BotonRedondo icono="create-outline" etiqueta="Editar cliente" onPress={() => router.push({ pathname: '/cliente-form', params: { id } })} />
                {puedeBorrar ? <BotonRedondo icono="trash-outline" etiqueta="Borrar cliente" onPress={borrar} /> : null}
              </>
            ) : undefined
          }
        />
      }
    >
      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <EsqueletoLista />
      ) : !c ? (
        <Aviso imagen={vacios.busqueda} titulo="Cliente no encontrado" mensaje="Puede que se haya borrado." />
      ) : (
        <>
          <Aparece>
            <Hoja style={{ gap: espacios.s }}>
              <FilaDato etiqueta="Teléfono" valor={c.telefono ?? 'Sin teléfono'} />
              <FilaDato etiqueta="Cliente desde" valor={c.creado ? fechaCorta(c.creado.slice(0, 10)) : '—'} />
              <FilaDato etiqueta="Nota" valor={c.nota ?? 'Sin nota'} separador={false} />
              {telefonoWhatsApp(c.telefono) ? <BotonContorno texto="Escribir por WhatsApp" icono="logo-whatsapp" onPress={() => Linking.openURL(`https://wa.me/${telefonoWhatsApp(c.telefono)}`)} /> : null}
              <BotonContorno texto="Dar un turno" icono="add-circle-outline" onPress={() => router.push({ pathname: '/turno-nuevo', params: { cliente: id } })} />
            </Hoja>
          </Aparece>
          <HistorialCliente turnos={datos.turnos} />
        </>
      )}
    </Pantalla>
  );
}
