import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';

import { ElegirCliente, ElegirServicio, type ClienteElegido } from '../../src/components/reserva';
import { Aparece, BotonDegradado, Campo, Chips, EncabezadoApp, EsqueletoLista, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { Text } from '../../src/components/ui/Texto';
import { guardarCliente, listarClientes, listarProfesionales, listarServicios } from '../../src/db/catalogo';
import { anotarEnEspera, listarEspera } from '../../src/db/espera';
import { useDatos } from '../../src/hooks/useDatos';
import { FRANJAS, validarEspera, type Franja } from '../../src/lib/espera';
import { hoyISO, sumarDias } from '../../src/lib/fechas';
import { volver } from '../../src/lib/navegacion';
import { useSesion } from '../../src/lib/sesion';
import { espacios } from '../../src/ui/tokens';

/** Anotar a alguien en la lista de espera con su preferencia (HU-04, RP-04). */
export default function EsperaNueva() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const esCliente = sesion?.rol === 'cliente';
  const p = useLocalSearchParams<{ servicio?: string; desde?: string }>();
  const hoy = hoyISO();
  const [servicioId, setServicioId] = useState<number | null>(p.servicio ? Number(p.servicio) : null);
  const [cliente, setCliente] = useState<ClienteElegido>(esCliente && sesion?.clienteId ? { id: sesion.clienteId } : null);
  const [desde, setDesde] = useState(p.desde ?? hoy);
  const [hasta, setHasta] = useState(sumarDias(p.desde ?? hoy, 7));
  const [franja, setFranja] = useState<Franja>('cualquiera');
  const [prof, setProf] = useState<string>('cualquiera');
  const [nota, setNota] = useState('');
  const [errores, setErrores] = useState<Record<string, string | undefined>>({});
  const [guardando, setGuardando] = useState(false);
  const { datos } = useDatos(async () => {
    const [servicios, clientes, profesionales, espera] = await Promise.all([listarServicios(db, true), esCliente ? Promise.resolve([]) : listarClientes(db), listarProfesionales(db, true), listarEspera(db, true)]);
    return { servicios, clientes, profesionales, espera };
  }, [db]);

  async function guardar() {
    if (!datos) return;
    const nuevo = cliente && 'nuevo' in cliente ? cliente.nuevo : null;
    const clienteId = cliente && 'id' in cliente ? cliente.id : nuevo?.nombre.trim() ? -1 : null;
    const e = validarEspera({ clienteId, servicioId, desde, hasta }, datos.espera, hoy);
    setErrores(e);
    if (Object.values(e).some(Boolean)) return;
    setGuardando(true);
    try {
      const id = nuevo ? await guardarCliente(db, { nombre: nuevo.nombre, telefono: nuevo.telefono, nota: '' }) : clienteId!;
      await anotarEnEspera(db, { clienteId: id, servicioId: servicioId!, profesionalId: prof === 'cualquiera' ? null : Number(prof), desde, hasta, franja, nota }, sesion?.nombre ?? 'TurnoYa');
      dialogos.toast(esCliente ? 'Listo: te avisamos si se libera un turno' : 'Guardado correctamente.', { tipo: 'exito' });
      volver(router, '/espera');
    } catch (err) {
      setGuardando(false);
      dialogos.avisar({ titulo: 'No se pudo guardar', mensaje: err instanceof Error ? err.message : 'Inténtalo de nuevo.', tipo: 'error' });
    }
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo={esCliente ? 'Avísame si se libera' : 'Anotar en espera'} subtitulo="Queda en la lista por orden de llegada" onAtras={() => volver(router)} />} pie={<BotonDegradado texto="Anotar en la lista" icono="hourglass-outline" onPress={guardar} cargando={guardando} />}>
      {!datos ? (
        <EsqueletoLista />
      ) : (
        <>
          {!esCliente ? (
            <Aparece>
              <Hoja style={{ gap: espacios.m }}>
                <TituloSeccion titulo="Cliente" icono="person" />
                <ElegirCliente clientes={datos.clientes} valor={cliente} onCambiar={setCliente} errores={{ cliente: errores.clienteId }} />
              </Hoja>
            </Aparece>
          ) : errores.clienteId ? (
            <Text className="text-[13px] font-bold text-peligro text-center">{errores.clienteId}</Text>
          ) : null}
          <Aparece indice={1}>
            <Hoja relleno={espacios.m}>
              <TituloSeccion titulo="Servicio" icono="cut" />
              <ElegirServicio servicios={datos.servicios} valor={servicioId} onCambiar={(s) => setServicioId(s.id)} />
              {errores.servicioId ? <Text className="text-[13px] font-bold text-peligro">{errores.servicioId}</Text> : null}
            </Hoja>
          </Aparece>
          <Aparece indice={2}>
            <Hoja style={{ gap: espacios.m }}>
              <TituloSeccion titulo="Preferencia" subtitulo="Rango de días, franja y profesional" icono="options" />
              <Campo etiqueta="Desde (AAAA-MM-DD)" icono="calendar-outline" value={desde} onChangeText={setDesde} error={errores.desde} />
              <Campo etiqueta="Hasta (AAAA-MM-DD)" icono="calendar-outline" value={hasta} onChangeText={setHasta} error={errores.hasta} />
              <Chips<Franja> etiqueta="Franja" valor={franja} onCambiar={setFranja} opciones={FRANJAS.map((f) => ({ valor: f.valor, texto: f.texto, icono: f.icono as never }))} />
              <Chips<string> etiqueta="Profesional" valor={prof} onCambiar={setProf} opciones={[{ valor: 'cualquiera', texto: 'Cualquiera' }, ...datos.profesionales.map((x) => ({ valor: String(x.id), texto: x.nombre.split(' ')[0] }))]} />
              <Campo etiqueta="Nota" icono="chatbox-ellipses-outline" placeholder="Opcional" value={nota} onChangeText={setNota} maxLength={200} />
            </Hoja>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
