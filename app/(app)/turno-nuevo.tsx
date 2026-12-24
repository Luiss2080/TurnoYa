import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Linking, View } from 'react-native';

import { ElegirCliente, ElegirProfesional, ElegirServicio, type ClienteElegido } from '../../src/components/reserva';
import { SelectorHoras, SelectorSemana } from '../../src/components/turnos';
import { Aparece, Aviso, BotonDegradado, Campo, Chips, EncabezadoApp, EsqueletoLista, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { Text } from '../../src/components/ui/Texto';
import { datosNegocio, plantillas } from '../../src/db/ajustes';
import { guardarCliente, listarClientes, listarProfesionales, listarServicios, todosLosHorarios } from '../../src/db/catalogo';
import { idsFavoritos } from '../../src/db/favoritos';
import { crearTurno } from '../../src/db/turnos';
import { useDatos } from '../../src/hooks/useDatos';
import { useHorasLibres } from '../../src/hooks/useHorasLibres';
import { diaDeFecha, momento } from '../../src/lib/agenda';
import { diasEntre, hoyISO, inicioSemana } from '../../src/lib/fechas';
import { formatearMontoCorto } from '../../src/lib/format';
import { armarMensaje, enlaceWhatsApp } from '../../src/lib/mensajes';
import { leerMonto, MEDIOS_PAGO, type MedioPago } from '../../src/lib/pagos';
import { MAXIMO_DIAS_RESERVA } from '../../src/lib/turnos';
import { validarCliente, validarReserva } from '../../src/lib/validacion';
import { volver } from '../../src/lib/navegacion';
import { useSesion } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

export default function TurnoNuevo() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const esCliente = sesion?.rol === 'cliente';
  const p = useLocalSearchParams<{ fecha?: string; servicio?: string; profesional?: string; cliente?: string }>();
  const hoy = hoyISO();
  const [servicioId, setServicioId] = useState<number | null>(p.servicio ? Number(p.servicio) : null);
  const [profesionalId, setProfesionalId] = useState<number | null>(p.profesional ? Number(p.profesional) : sesion?.profesionalId ?? null);
  const [fecha, setFecha] = useState(p.fecha && p.fecha >= hoy ? p.fecha : hoy);
  const [lunes, setLunes] = useState(inicioSemana(fecha));
  const [hora, setHora] = useState('');
  const [cliente, setCliente] = useState<ClienteElegido>(esCliente && sesion?.clienteId ? { id: sesion.clienteId } : p.cliente ? { id: Number(p.cliente) } : null);
  const [anticipo, setAnticipo] = useState('');
  const [medio, setMedio] = useState<MedioPago>('qr');
  const [nota, setNota] = useState('');
  const [errores, setErrores] = useState<Record<string, string | undefined>>({});
  const [guardando, setGuardando] = useState(false);

  const { datos, error, recargar } = useDatos(async () => {
    const [servicios, profesionales, clientes, horarios, favoritos, negocio] = await Promise.all([
      listarServicios(db, true),
      listarProfesionales(db, true),
      esCliente ? Promise.resolve([]) : listarClientes(db),
      todosLosHorarios(db),
      sesion ? idsFavoritos(db, sesion.cuentaId) : Promise.resolve(new Set<number>()),
      datosNegocio(db),
    ]);
    return { servicios, profesionales, clientes, horarios, favoritos, negocio };
  }, [db]);

  const servicio = datos?.servicios.find((s) => s.id === servicioId) ?? null;
  const { horas, sinAtencion } = useHorasLibres(profesionalId, fecha, servicio?.minutos ?? null);
  const atiende = (f: string) => !profesionalId || (datos?.horarios ?? []).some((h) => h.profesional_id === profesionalId && h.dia_semana === diaDeFecha(f));

  async function guardar() {
    if (!datos || !servicio) return setErrores({ servicioId: 'Elige el servicio' });
    const nuevo = cliente && 'nuevo' in cliente ? cliente.nuevo : null;
    const eCliente = nuevo ? validarCliente({ nombre: nuevo.nombre, telefono: nuevo.telefono, nota: '' }) : {};
    const e = validarReserva({ servicioId, profesionalId, fecha, hora, clienteId: cliente ? (nuevo ? -1 : (cliente as { id: number }).id) : null, anticipo, precio: servicio.precio });
    if (diasEntre(hoy, fecha) > MAXIMO_DIAS_RESERVA) e.fecha = `Como máximo ${MAXIMO_DIAS_RESERVA} días adelante`;
    const todos = { ...e, nombre: eCliente.nombre, telefono: eCliente.telefono };
    setErrores(todos);
    if (Object.values(todos).some(Boolean)) return dialogos.toast('Revisa los datos marcados', { tipo: 'error' });
    setGuardando(true);
    try {
      const clienteId = nuevo ? await guardarCliente(db, { nombre: nuevo.nombre, telefono: nuevo.telefono, nota: '' }) : (cliente as { id: number }).id;
      const monto = leerMonto(anticipo) ?? 0;
      const id = await crearTurno(
        db,
        { clienteId, servicioId: servicio.id, profesionalId: profesionalId!, fecha, hora, minutos: servicio.minutos, precio: servicio.precio, nota, anticipo: monto > 0 ? { monto, medio } : null, origen: esCliente ? 'cliente' : 'negocio' },
        sesion?.nombre ?? 'TurnoYa',
      );
      router.replace({ pathname: '/turno/[id]', params: { id } });
      if (!esCliente) {
        const c = nuevo ?? datos.clientes.find((x) => x.id === clienteId);
        const prof = datos.profesionales.find((x) => x.id === profesionalId)?.nombre ?? '';
        const texto = armarMensaje((await plantillas(db)).confirmacion, { cliente: c?.nombre ?? '', servicio: servicio.nombre, profesional: prof, inicio: momento(fecha, hora), negocio: datos.negocio.nombre });
        const enlace = enlaceWhatsApp(c && 'telefono' in c ? c.telefono : null, texto);
        if (enlace && (await dialogos.confirmar({ titulo: 'Turno reservado', mensaje: '¿Le mandas la confirmación por WhatsApp?', tipo: 'exito', textoAceptar: 'Enviar', textoCancelar: 'Ahora no' }))) Linking.openURL(enlace);
      } else {
        dialogos.toast('Turno reservado. El local te confirmará.', { tipo: 'exito' });
      }
    } catch (err) {
      setGuardando(false);
      dialogos.avisar({ titulo: 'No se pudo reservar', mensaje: err instanceof Error ? err.message : 'Inténtalo de nuevo.', tipo: 'error' });
    }
  }

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo={esCliente ? 'Reservar turno' : 'Nuevo turno'} subtitulo="Servicio, profesional, día y hora" onAtras={() => volver(router)} />}
      pie={datos && datos.servicios.length && datos.profesionales.length ? <BotonDegradado texto={servicio && hora ? `Reservar · ${formatearMontoCorto(servicio.precio)}` : 'Reservar'} icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} /> : undefined}
    >
      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <EsqueletoLista />
      ) : !datos.servicios.length || !datos.profesionales.length ? (
        <Aviso
          imagen={vacios.servicios}
          titulo="Todavía no se puede reservar"
          mensaje={esCliente ? 'El local todavía no cargó sus servicios u horarios.' : 'Primero carga al menos un servicio y un profesional con horario.'}
          accion={esCliente ? undefined : !datos.servicios.length ? 'Agregar servicio' : 'Agregar profesional'}
          onAccion={() => router.push(!datos.servicios.length ? '/servicio-form' : '/profesional-form')}
        />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.m}>
              <View className="px-[4px] pt-[6px]"><TituloSeccion titulo="1. Servicio" icono="cut" /></View>
              <ElegirServicio servicios={datos.servicios} valor={servicioId} onCambiar={(s) => { setServicioId(s.id); setHora(''); }} />
              {errores.servicioId ? <Text className="text-[13px] font-bold text-peligro px-[4px]">{errores.servicioId}</Text> : null}
            </Hoja>
          </Aparece>
          <Aparece indice={1}>
            <Hoja style={{ gap: espacios.m }}>
              <TituloSeccion titulo="2. Profesional" icono="person" />
              <ElegirProfesional profesionales={datos.profesionales} valor={profesionalId} favoritos={datos.favoritos} onCambiar={(id) => { setProfesionalId(id); setHora(''); }} />
              {errores.profesionalId ? <Text className="text-[13px] font-bold text-peligro">{errores.profesionalId}</Text> : null}
            </Hoja>
          </Aparece>
          <Aparece indice={2}>
            <Hoja style={{ gap: espacios.m }}>
              <TituloSeccion titulo="3. Día y hora" subtitulo="Solo se ofrecen horas libres de ese profesional" icono="time" />
              <SelectorSemana lunes={lunes} dia={fecha} hoy={hoy} onDia={(f) => { setFecha(f); setHora(''); }} onSemana={setLunes} deshabilitado={(f) => f < hoy || !atiende(f)} />
              {!servicio || !profesionalId ? (
                <Text className="text-[13.5px] text-gris dark:text-noche-gris">Elige servicio y profesional para ver las horas libres.</Text>
              ) : horas === null ? (
                <Text className="text-[13.5px] text-gris dark:text-noche-gris">Buscando horas libres…</Text>
              ) : horas.length === 0 ? (
                <Aviso plano imagen={vacios.espera} titulo={sinAtencion ? 'No atiende ese día' : 'Día completo'} mensaje={sinAtencion ? 'Elige otro día de la semana.' : 'Prueba otro día o anótalo en la lista de espera.'} accion={esCliente || sinAtencion ? undefined : 'Anotar en espera'} onAccion={() => router.push({ pathname: '/espera-nueva', params: { servicio: servicio.id, desde: fecha } })} />
              ) : (
                <SelectorHoras horas={horas} valor={hora} onCambiar={setHora} />
              )}
              {errores.hora || errores.fecha ? <Text className="text-[13px] font-bold text-peligro">{errores.fecha ?? errores.hora}</Text> : null}
            </Hoja>
          </Aparece>
          {!esCliente ? (
            <Aparece indice={3}>
              <Hoja style={{ gap: espacios.m }}>
                <TituloSeccion titulo="4. Cliente" icono="people" />
                <ElegirCliente clientes={datos.clientes} valor={cliente} onCambiar={setCliente} errores={{ nombre: errores.nombre, telefono: errores.telefono, cliente: errores.clienteId }} />
              </Hoja>
            </Aparece>
          ) : null}
          <Aparece indice={4}>
            <Hoja style={{ gap: espacios.m }}>
              <TituloSeccion titulo={esCliente ? '4. Nota para el local' : '5. Anticipo y nota'} subtitulo={esCliente ? undefined : 'El anticipo reduce las ausencias'} icono="cash" />
              {!esCliente ? (
                <>
                  <Campo
                    etiqueta="Anticipo (Bs)"
                    icono="cash-outline"
                    placeholder="0"
                    keyboardType="decimal-pad"
                    value={anticipo}
                    onChangeText={setAnticipo}
                    error={errores.anticipo}
                    ayuda={servicio ? `Sugerido: ${formatearMontoCorto(Math.round((servicio.precio * datos.negocio.anticipoSugerido) / 100))} (${datos.negocio.anticipoSugerido} %). Saldo al atender.` : 'Opcional'}
                  />
                  {leerMonto(anticipo) ? <Chips<MedioPago> etiqueta="Medio del anticipo" valor={medio} onCambiar={setMedio} opciones={MEDIOS_PAGO.map((m) => ({ valor: m.valor, texto: m.texto, icono: m.icono as never }))} /> : null}
                </>
              ) : null}
              <Campo etiqueta="Nota" icono="chatbox-ellipses-outline" placeholder="Algo que debamos saber (opcional)" value={nota} onChangeText={setNota} maxLength={200} />
            </Hoja>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
