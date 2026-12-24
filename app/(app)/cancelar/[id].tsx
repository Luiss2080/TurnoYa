import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';

import { Aparece, Aviso, BotonDegradado, Campo, Chips, EncabezadoApp, EsqueletoLista, FilaDato, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../../src/components/ui';
import { Text } from '../../../src/components/ui/Texto';
import { candidatosDe } from '../../../src/db/espera';
import { cancelarTurno, obtenerTurno } from '../../../src/db/turnos';
import { useDatos } from '../../../src/hooks/useDatos';
import { formatearMonto } from '../../../src/lib/format';
import { volver } from '../../../src/lib/navegacion';
import { MEDIOS_PAGO, type MedioPago } from '../../../src/lib/pagos';
import { ahoraMomento, MENSAJE_RP02, textoCuando, validarCancelacion, type DestinoAnticipo } from '../../../src/lib/turnos';
import { useSesion } from '../../../src/lib/sesion';
import { vacios } from '../../../src/ui/imagenes';
import { espacios } from '../../../src/ui/tokens';

const MOTIVOS = ['Avisó que no puede', 'Se enfermó', 'Cambio de planes', 'Lo cancela el local'];

/** Cancelar (RB-04 con confirmación) registrando qué pasa con el anticipo (RP-02). */
export default function Cancelar() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const esCliente = sesion?.rol === 'cliente';
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const [motivo, setMotivo] = useState('');
  const [destino, setDestino] = useState<DestinoAnticipo | null>(null);
  const [medio, setMedio] = useState<MedioPago>('efectivo');
  const [errores, setErrores] = useState<{ destino?: string; motivo?: string }>({});
  const [guardando, setGuardando] = useState(false);
  const { datos } = useDatos(async () => ({ t: await obtenerTurno(db, id) }), [db, id]);
  const t = datos?.t;

  async function guardar() {
    if (!t) return;
    // El cliente no decide sobre el anticipo: queda retenido y el local puede devolverlo después.
    const elegido = esCliente && t.anticipo > 0 ? 'retenido' : destino;
    const e = validarCancelacion({ anticipo: t.anticipo, destino: elegido, motivo });
    setErrores(e);
    if (e.destino || e.motivo) return;
    if (!(await dialogos.confirmar({ titulo: '¿Cancelar el turno?', mensaje: 'El horario queda libre para otra persona.', peligro: true, textoAceptar: 'Cancelar turno', textoCancelar: 'Volver' }))) return;
    setGuardando(true);
    try {
      await cancelarTurno(db, id, { motivo, destino: elegido, medio }, sesion?.nombre ?? 'TurnoYa');
      const candidatos = !esCliente && t.inicio > ahoraMomento() ? await candidatosDe(db, id) : [];
      dialogos.toast('Turno cancelado', { tipo: 'exito' });
      if (candidatos.length) router.replace({ pathname: '/oferta/[id]', params: { id } });
      else volver(router);
    } catch (err) {
      setGuardando(false);
      dialogos.avisar({ titulo: 'No se pudo cancelar', mensaje: err instanceof Error ? err.message : 'Inténtalo de nuevo.', tipo: 'error' });
    }
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Cancelar turno" subtitulo={t ? textoCuando(t.inicio) : undefined} onAtras={() => volver(router)} />} pie={t && t.estado !== 'cancelado' ? <BotonDegradado texto="Cancelar turno" icono="close-circle-outline" variante="peligro" onPress={guardar} cargando={guardando} /> : undefined}>
      {!datos ? (
        <EsqueletoLista />
      ) : !t ? (
        <Aviso imagen={vacios.busqueda} titulo="Turno no encontrado" mensaje="Puede que se haya borrado." />
      ) : t.estado === 'cancelado' ? (
        <Aviso imagen={vacios.agenda} titulo="Ya está cancelado" mensaje="Este turno ya se canceló." accion="Volver" onAccion={() => volver(router)} />
      ) : (
        <>
          <Aparece>
            <Hoja style={{ gap: espacios.s }}>
              <TituloSeccion titulo={esCliente ? t.servicio : t.cliente} subtitulo={`${t.servicio} con ${t.profesional}`} icono="calendar" />
              <FilaDato etiqueta="Anticipo pagado" valor={formatearMonto(t.anticipo)} separador={false} />
            </Hoja>
          </Aparece>
          {t.anticipo > 0 ? (
            <Aparece indice={1}>
              <Hoja style={{ gap: espacios.m }}>
                <TituloSeccion titulo="¿Qué pasa con el anticipo?" subtitulo={MENSAJE_RP02} icono="wallet" />
                {esCliente ? (
                  <Text className="text-[14px] text-tinta dark:text-noche-tinta leading-[20px]">El local decide si te devuelve el anticipo. Si quieres reclamarlo, escríbenos desde Ayuda.</Text>
                ) : (
                  <>
                    <Chips<DestinoAnticipo>
                      etiqueta="Destino del anticipo"
                      valor={destino}
                      onCambiar={setDestino}
                      opciones={[
                        { valor: 'devuelto', texto: 'Se devuelve', icono: 'arrow-undo' },
                        { valor: 'retenido', texto: 'Se retiene', icono: 'lock-closed' },
                      ]}
                    />
                    {destino === 'devuelto' ? <Chips<MedioPago> etiqueta="Cómo se devuelve" valor={medio} onCambiar={setMedio} opciones={MEDIOS_PAGO.map((m) => ({ valor: m.valor, texto: m.texto, icono: m.icono as never }))} /> : null}
                    {errores.destino ? <Text className="text-[13px] font-bold text-peligro dark:text-noche-peligro">{errores.destino}</Text> : null}
                  </>
                )}
              </Hoja>
            </Aparece>
          ) : null}
          <Aparece indice={2}>
            <Hoja style={{ gap: espacios.m }}>
              <TituloSeccion titulo="Motivo" subtitulo="Opcional" icono="chatbox-ellipses" />
              <Chips<string> etiqueta="Motivos frecuentes" valor={MOTIVOS.includes(motivo) ? motivo : null} onCambiar={setMotivo} opciones={MOTIVOS.map((m) => ({ valor: m, texto: m }))} />
              <Campo etiqueta="Detalle" icono="create-outline" placeholder="Escribe el motivo" value={motivo} onChangeText={setMotivo} error={errores.motivo} maxLength={200} />
            </Hoja>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
