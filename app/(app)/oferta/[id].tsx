import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Linking, View } from 'react-native';

import { Aparece, Aviso, BotonContorno, Chip, EncabezadoApp, EsqueletoLista, Hoja, OpcionHoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../../../src/components/ui';
import { Text } from '../../../src/components/ui/Texto';
import { datosNegocio, plantillas } from '../../../src/db/ajustes';
import { aceptarOfertaHueco, candidatosDe, ofertasDe, ofrecerHueco, rechazarOferta } from '../../../src/db/espera';
import { obtenerTurno } from '../../../src/db/turnos';
import { useDatos } from '../../../src/hooks/useDatos';
import { textoRango } from '../../../src/lib/agenda';
import { huecoCerrado, MENSAJE_RP05, textoEstadoOferta, textoFranja } from '../../../src/lib/espera';
import { fechaCorta } from '../../../src/lib/fechas';
import { armarMensaje, enlaceWhatsApp } from '../../../src/lib/mensajes';
import { volver } from '../../../src/lib/navegacion';
import { textoCuando } from '../../../src/lib/turnos';
import { useSesion } from '../../../src/lib/sesion';
import { vacios } from '../../../src/ui/imagenes';
import { espacios } from '../../../src/ui/tokens';

/** Oferta del hueco cancelado (HU-05): candidatos de la lista de espera con WhatsApp; si uno acepta se cierran las otras (RP-05). */
export default function OfertaHueco() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const { datos, recargar } = useDatos(async () => {
    const [t, candidatos, ofertas, negocio, textos] = await Promise.all([obtenerTurno(db, id), candidatosDe(db, id), ofertasDe(db, id), datosNegocio(db), plantillas(db)]);
    return { t, candidatos, ofertas, negocio, textos };
  }, [db, id]);
  const t = datos?.t;
  const cerrado = datos ? huecoCerrado(datos.ofertas) : false;
  const aceptada = datos?.ofertas.find((o) => o.estado === 'aceptada');
  const yaOfrecidos = new Set(datos?.ofertas.map((o) => o.espera_id));

  async function escribir(esperaId: number, nombre: string, telefono: string | null) {
    if (!datos || !t) return;
    try {
      await ofrecerHueco(db, id, esperaId);
      const texto = armarMensaje(datos.textos.oferta, { cliente: nombre, servicio: t.servicio, profesional: t.profesional, inicio: t.inicio, negocio: datos.negocio.nombre });
      const enlace = enlaceWhatsApp(telefono, texto);
      if (enlace) await Linking.openURL(enlace);
      else dialogos.toast('Oferta anotada. Sin teléfono: llámalo o escríbele por otro medio.');
      recargar();
    } catch (e) {
      dialogos.avisar({ titulo: 'No se pudo ofrecer', mensaje: e instanceof Error ? e.message : 'Inténtalo de nuevo.', tipo: 'aviso' });
      recargar();
    }
  }

  async function acepta(ofertaId: number, nombre: string) {
    if (!(await dialogos.confirmar({ titulo: `¿${nombre} acepta el hueco?`, mensaje: `Se le reserva el turno y se cierran las otras ofertas. ${MENSAJE_RP05}`, tipo: 'exito', textoAceptar: 'Sí, reservar' }))) return;
    try {
      const nuevo = await aceptarOfertaHueco(db, ofertaId, sesion?.nombre ?? 'TurnoYa');
      dialogos.toast('Hueco ocupado: turno reservado', { tipo: 'exito' });
      router.replace({ pathname: '/turno/[id]', params: { id: nuevo } });
    } catch (e) {
      dialogos.avisar({ titulo: 'No se pudo reservar', mensaje: e instanceof Error ? e.message : 'Inténtalo de nuevo.', tipo: 'error' });
      recargar();
    }
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Ofrecer el hueco" subtitulo={t ? textoCuando(t.inicio) : undefined} onAtras={() => volver(router, '/espera')} />}>
      {!datos ? (
        <EsqueletoLista />
      ) : !t ? (
        <Aviso imagen={vacios.busqueda} titulo="Turno no encontrado" mensaje="Puede que se haya borrado." />
      ) : (
        <>
          <Aparece>
            <Hoja acento style={{ gap: espacios.s }}>
              <TituloSeccion titulo={`${textoRango(t.inicio, t.fin)} · ${t.servicio}`} subtitulo={`Con ${t.profesional} · liberado por ${t.cliente}`} icono="sparkles" />
              {cerrado && aceptada ? <Chip texto={`Ocupado por ${aceptada.cliente}`} tono="exito" icono="checkmark-circle" /> : <Chip texto="Hueco libre" tono="aviso" icono="time" />}
            </Hoja>
          </Aparece>

          {datos.ofertas.length ? (
            <>
              <Aparece indice={1}>
                <TituloSeccion titulo="Ofertas enviadas" subtitulo={cerrado ? MENSAJE_RP05 : 'Marca la respuesta de cada persona'} icono="chatbubbles" />
              </Aparece>
              <Aparece indice={1}>
                <Hoja relleno={espacios.m}>
                  {datos.ofertas.map((o, i) => (
                    <View key={o.id}>
                      {i > 0 ? <Separador /> : null}
                      <OpcionHoja icono="person" texto={o.cliente} detalle={`${textoEstadoOferta(o.estado)} · ${fechaCorta(o.creado.slice(0, 10))}`} derecha={<Chip texto={textoEstadoOferta(o.estado)} tono={o.estado === 'aceptada' ? 'exito' : o.estado === 'enviada' ? 'info' : 'neutro'} />} />
                      {o.estado === 'enviada' && !cerrado ? (
                        <View className="flex-row gap-[8px] mb-[8px]">
                          <BotonContorno texto="Aceptó" icono="checkmark" onPress={() => acepta(o.id, o.cliente)} className="flex-1" />
                          <BotonContorno texto="No puede" icono="close" onPress={async () => { await rechazarOferta(db, o.id); recargar(); }} className="flex-1" />
                        </View>
                      ) : null}
                    </View>
                  ))}
                </Hoja>
              </Aparece>
            </>
          ) : null}

          {!cerrado ? (
            <>
              <Aparece indice={2}>
                <TituloSeccion titulo="Candidatos de la lista" subtitulo="Mismo servicio, día y franja · por orden de llegada" icono="hourglass" />
              </Aparece>
              <Aparece indice={2}>
                <Hoja relleno={espacios.m}>
                  {datos.candidatos.filter((c) => !yaOfrecidos.has(c.id)).length === 0 ? (
                    <Aviso plano imagen={vacios.espera} titulo="Sin candidatos" mensaje="Nadie de la lista de espera encaja con este hueco." accion="Ver lista de espera" onAccion={() => router.push('/espera')} />
                  ) : (
                    datos.candidatos
                      .filter((c) => !yaOfrecidos.has(c.id))
                      .map((c, i) => (
                        <View key={c.id}>
                          {i > 0 ? <Separador /> : null}
                          <OpcionHoja icono="logo-whatsapp" variante="exito" texto={`${i + 1}. ${c.cliente}`} detalle={`${textoFranja(c.franja)} · del ${fechaCorta(c.desde)} al ${fechaCorta(c.hasta)}`} onPress={() => escribir(c.id, c.cliente, c.telefono)} />
                        </View>
                      ))
                  )}
                </Hoja>
              </Aparece>
              <Text className="text-center text-[12.5px] text-gris dark:text-noche-gris">Al tocar un candidato se abre WhatsApp con la oferta y queda anotada.</Text>
            </>
          ) : null}
        </>
      )}
    </Pantalla>
  );
}
