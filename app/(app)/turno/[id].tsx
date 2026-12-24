import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Linking, View } from 'react-native';

import { ChipEstado, CuentaTurno } from '../../../src/components/turnos';
import { Aparece, Aviso, BotonContorno, BotonDegradado, BotonRedondo, EncabezadoApp, EsqueletoLista, FilaDato, Hoja, OpcionHoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../../../src/components/ui';
import { Text } from '../../../src/components/ui/Texto';
import { datosNegocio, plantillas } from '../../../src/db/ajustes';
import { borrarTurno, cambiarEstado, marcarRecordado, obtenerTurno, pagosDe } from '../../../src/db/turnos';
import { useDatos } from '../../../src/hooks/useDatos';
import { textoDuracion, textoRango } from '../../../src/lib/agenda';
import { cuentaTurno } from '../../../src/lib/pagos';
import { armarMensaje, enlaceWhatsApp } from '../../../src/lib/mensajes';
import { volver } from '../../../src/lib/navegacion';
import { accionesTurno, ahoraMomento, clientePuedeCambiar, HORAS_MINIMAS_CAMBIO, puedeRecordar, textoCuando } from '../../../src/lib/turnos';
import { usePermiso, useSesion } from '../../../src/lib/sesion';
import { vacios } from '../../../src/ui/imagenes';
import { espacios } from '../../../src/ui/tokens';

export default function DetalleTurno() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const puedeBorrar = usePermiso('borrar');
  const esCliente = sesion?.rol === 'cliente';
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const { datos, error, recargar } = useDatos(async () => {
    const [t, pagos, negocio, textos] = await Promise.all([obtenerTurno(db, id), pagosDe(db, id), datosNegocio(db), plantillas(db)]);
    return { t, pagos, negocio, plantillas: textos };
  }, [db, id]);
  const por = sesion?.nombre ?? 'TurnoYa';
  const ahora = ahoraMomento();

  const t = datos?.t ?? null;
  const propio = !esCliente || (t && t.cliente_id === sesion?.clienteId);

  async function estado(nuevo: 'confirmado' | 'atendido' | 'ausente', texto: string) {
    if (nuevo === 'ausente' && !(await dialogos.confirmar({ titulo: '¿Marcar que no vino?', mensaje: 'Queda en el historial del cliente como ausencia.', tipo: 'aviso' }))) return;
    await cambiarEstado(db, id, nuevo, por);
    dialogos.toast(texto, { tipo: 'exito' });
    await recargar();
    if (nuevo === 'atendido' && t && datos && cuentaTurno(t.precio, datos.pagos).saldo > 0) router.push({ pathname: '/pago/[id]', params: { id, tipo: 'saldo' } });
  }

  async function recordar() {
    if (!datos || !t) return;
    const ok = puedeRecordar(t, ahora);
    if (!ok.ok) return dialogos.avisar({ titulo: 'No se puede recordar', mensaje: ok.error, tipo: 'aviso' });
    const texto = armarMensaje(datos.plantillas.recordatorio, { cliente: t.cliente, servicio: t.servicio, profesional: t.profesional, inicio: t.inicio, negocio: datos.negocio.nombre });
    const enlace = enlaceWhatsApp(t.telefono, texto);
    if (!enlace) return dialogos.avisar({ titulo: 'Falta el teléfono', mensaje: 'Carga el teléfono del cliente para escribirle por WhatsApp.', tipo: 'aviso' });
    await Linking.openURL(enlace);
    await marcarRecordado(db, id, ahora, por);
    dialogos.toast('Marcado como recordado', { tipo: 'exito' });
    recargar();
  }

  async function borrar() {
    if (!(await dialogos.confirmar({ titulo: '¿Borrar el turno?', mensaje: '¿Seguro que quieres borrarlo? Esta acción no se puede deshacer: se borran también sus pagos.', peligro: true, textoAceptar: 'Borrar' }))) return;
    await borrarTurno(db, id);
    dialogos.toast('Turno borrado');
    volver(router, '/agenda');
  }

  const acciones = t && propio ? accionesTurno(t, ahora, esCliente) : [];
  const clientePuede = t ? clientePuedeCambiar(t.inicio, new Date()) : false;

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo={t ? (esCliente ? t.servicio : t.cliente) : 'Turno'}
          subtitulo={t ? textoCuando(t.inicio) : undefined}
          onAtras={() => volver(router, '/agenda')}
          acciones={t && puedeBorrar ? <BotonRedondo icono="trash-outline" etiqueta="Borrar turno" onPress={borrar} /> : undefined}
        />
      }
    >
      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <EsqueletoLista />
      ) : !t || !propio ? (
        <Aviso imagen={vacios.busqueda} titulo="Turno no encontrado" mensaje="Puede que se haya borrado." accion="Volver" onAccion={() => volver(router, '/agenda')} />
      ) : (
        <>
          <Aparece>
            <Hoja acento style={{ gap: espacios.s }}>
              <View className="flex-row items-center justify-between">
                <TituloSeccion titulo={textoRango(t.inicio, t.fin)} subtitulo={textoDuracion(t.minutos)} icono="time" />
                <ChipEstado estado={t.estado} />
              </View>
              <FilaDato etiqueta="Servicio" valor={t.servicio} />
              <FilaDato etiqueta="Profesional" valor={t.profesional} />
              {!esCliente ? <FilaDato etiqueta="Cliente" valor={`${t.cliente}${t.telefono ? ` · ${t.telefono}` : ''}`} /> : null}
              {t.nota ? <FilaDato etiqueta="Nota" valor={t.nota} /> : null}
              {t.recordado ? <FilaDato etiqueta="Recordatorio" valor="Enviado por WhatsApp" /> : null}
              {t.estado === 'cancelado' ? <FilaDato etiqueta="Motivo" valor={t.motivo_cancelacion ?? 'Sin motivo'} separador={false} /> : null}
            </Hoja>
          </Aparece>
          <Aparece indice={1}>
            <CuentaTurno precio={t.precio} pagos={datos.pagos} cancelado={t.estado === 'cancelado'} destino={t.destino_anticipo} />
          </Aparece>
          {acciones.length ? (
            <Aparece indice={2}>
              <Hoja relleno={espacios.m}>
                {acciones.includes('confirmar') ? <OpcionHoja icono="checkmark-circle" variante="exito" texto="Confirmar asistencia" detalle="El cliente respondió que viene" onPress={() => estado('confirmado', 'Turno confirmado')} /> : null}
                {acciones.includes('atender') ? (<><Separador /><OpcionHoja icono="ribbon" texto="Marcar como atendido" detalle="Y cobrar el saldo" onPress={() => estado('atendido', 'Turno atendido')} /></>) : null}
                {acciones.includes('recordar') ? (<><Separador /><OpcionHoja icono="logo-whatsapp" variante="exito" texto="Recordar por WhatsApp" detalle="Con fecha, hora y servicio" onPress={recordar} /></>) : null}
                {acciones.includes('cobrar') && cuentaTurno(t.precio, datos.pagos).saldo > 0 ? (<><Separador /><OpcionHoja icono="cash" texto="Registrar pago" detalle="Anticipo o saldo" onPress={() => router.push({ pathname: '/pago/[id]', params: { id, tipo: t.estado === 'atendido' ? 'saldo' : 'anticipo' } })} /></>) : null}
                {acciones.includes('reprogramar') && (!esCliente || clientePuede) ? (<><Separador /><OpcionHoja icono="swap-horizontal" texto="Reprogramar" detalle="Otro día, hora o profesional" onPress={() => router.push({ pathname: '/reprogramar/[id]', params: { id } })} /></>) : null}
                {acciones.includes('ausente') ? (<><Separador /><OpcionHoja icono="person-remove" variante="aviso" texto="No vino" detalle="Registra la ausencia" onPress={() => estado('ausente', 'Ausencia registrada')} /></>) : null}
              </Hoja>
            </Aparece>
          ) : null}
          {esCliente && acciones.length && !clientePuede ? <Text className="text-center text-[12.5px] text-gris dark:text-noche-gris">Faltan menos de {HORAS_MINIMAS_CAMBIO} horas: para cambiarlo, llama al local.</Text> : null}
          {acciones.includes('cancelar') && (!esCliente || clientePuede) ? <BotonContorno texto="Cancelar turno" icono="close-circle-outline" peligro onPress={() => router.push({ pathname: '/cancelar/[id]', params: { id } })} /> : null}
          {t.estado === 'cancelado' && !esCliente && t.inicio > ahora ? <BotonDegradado texto="Ofrecer el hueco a la lista de espera" icono="sparkles" variante="acento" onPress={() => router.push({ pathname: '/oferta/[id]', params: { id } })} /> : null}
          {!esCliente ? <BotonContorno texto="Ver historial del cliente" icono="person-circle-outline" onPress={() => router.push({ pathname: '/cliente/[id]', params: { id: t.cliente_id } })} /> : null}
        </>
      )}
    </Pantalla>
  );
}
