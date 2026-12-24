import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Linking, View } from 'react-native';

import { Aparece, Aviso, Chips, EncabezadoApp, EsqueletoLista, Hoja, Pantalla, Pulsa, Separador, TituloSeccion, useDialogos } from '../../src/components/ui';
import { Text } from '../../src/components/ui/Texto';
import { datosNegocio, plantillas } from '../../src/db/ajustes';
import { listarTurnos, marcarRecordado } from '../../src/db/turnos';
import { useDatos } from '../../src/hooks/useDatos';
import { partes } from '../../src/lib/agenda';
import { fechaConDia, hoyISO, sumarDias } from '../../src/lib/fechas';
import { cantidad } from '../../src/lib/format';
import { armarMensaje, enlaceWhatsApp } from '../../src/lib/mensajes';
import { volver } from '../../src/lib/navegacion';
import { ahoraMomento, MENSAJE_RP03, paraRecordar } from '../../src/lib/turnos';
import { useSesion } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { colores, espacios } from '../../src/ui/tokens';

type Cuando = '0' | '1' | '2';

/** Lista de mañana para confirmar asistencia por WhatsApp (HU-03). Los cancelados no se recuerdan (RP-03). */
export default function Recordatorios() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const [cuando, setCuando] = useState<Cuando>('1');
  const fecha = sumarDias(hoyISO(), Number(cuando));
  const { datos, error, recargar } = useDatos(async () => {
    const [turnos, negocio, textos] = await Promise.all([listarTurnos(db, { desde: fecha, hasta: fecha }), datosNegocio(db), plantillas(db)]);
    return { lista: paraRecordar(turnos, fecha).filter((t) => t.inicio > ahoraMomento()), cancelados: turnos.filter((t) => t.estado === 'cancelado').length, negocio, textos };
  }, [db, fecha]);
  const pendientes = datos?.lista.filter((t) => !t.recordado).length ?? 0;

  async function recordar(t: NonNullable<typeof datos>['lista'][number]) {
    if (!datos) return;
    const enlace = enlaceWhatsApp(t.telefono, armarMensaje(datos.textos.recordatorio, { cliente: t.cliente, servicio: t.servicio, profesional: t.profesional, inicio: t.inicio, negocio: datos.negocio.nombre }));
    if (!enlace) return dialogos.avisar({ titulo: 'Falta el teléfono', mensaje: `Carga el teléfono de ${t.cliente} para escribirle por WhatsApp.`, tipo: 'aviso' });
    await Linking.openURL(enlace);
    try {
      await marcarRecordado(db, t.id, ahoraMomento(), sesion?.nombre ?? 'TurnoYa');
    } catch (e) {
      dialogos.avisar({ titulo: 'No se pudo marcar', mensaje: e instanceof Error ? e.message : '', tipo: 'aviso' });
    }
    recargar();
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Recordatorios" subtitulo="Confirma la asistencia por WhatsApp" onAtras={() => volver(router)} />}>
      <Aparece>
        <Hoja style={{ gap: espacios.s }}>
          <Chips<Cuando> etiqueta="Día" valor={cuando} onCambiar={setCuando} opciones={[{ valor: '0', texto: 'Hoy' }, { valor: '1', texto: 'Mañana' }, { valor: '2', texto: 'Pasado mañana' }]} />
          <Text className="text-[13px] text-gris dark:text-noche-gris">
            {fechaConDia(fecha).replace(/^./, (c) => c.toUpperCase())} · {cantidad(pendientes, 'por recordar', 'por recordar')}
          </Text>
        </Hoja>
      </Aparece>
      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <EsqueletoLista />
      ) : datos.lista.length === 0 ? (
        <Aparece indice={1}>
          <Aviso imagen={vacios.recordatorios} titulo="Nada que recordar" mensaje="No hay turnos abiertos para ese día." />
        </Aparece>
      ) : (
        <>
          <Aparece indice={1}>
            <TituloSeccion titulo="Turnos" subtitulo="Primero los que faltan" icono="logo-whatsapp" />
          </Aparece>
          <Aparece indice={1}>
            <Hoja relleno={espacios.m}>
              {datos.lista.map((t, i) => (
                <View key={t.id}>
                  {i > 0 ? <Separador /> : null}
                  <View className="flex-row items-center gap-[10px] py-[10px]">
                    <Pulsa onPress={() => router.push({ pathname: '/turno/[id]', params: { id: t.id } })} accessibilityLabel={`Abrir turno de ${t.cliente}`} className="flex-1">
                      <View className="flex-row items-center gap-[10px]">
                        <View className="w-[4px] h-[40px] rounded-[2px]" style={{ backgroundColor: t.color }} />
                        <View className="flex-1">
                          <Text className="text-[15.5px] font-extrabold text-tinta dark:text-noche-tinta" numberOfLines={1}>
                            {partes(t.inicio).hora} · {t.cliente}
                          </Text>
                          <Text className="text-[13px] text-gris dark:text-noche-gris" numberOfLines={1}>
                            {t.servicio} · {t.profesional}
                          </Text>
                        </View>
                      </View>
                    </Pulsa>
                    {t.recordado ? (
                      <View className="flex-row items-center gap-[4px]" accessibilityLabel="Ya recordado">
                        <Ionicons name="checkmark-done" size={18} color={colores.exito} />
                        <Text className="text-[12.5px] font-bold text-exito-oscuro dark:text-noche-exito-texto">Enviado</Text>
                      </View>
                    ) : (
                      <Pulsa onPress={() => recordar(t)} accessibilityLabel={`Recordar a ${t.cliente} por WhatsApp`} className="flex-row items-center gap-[6px] h-[44px] px-[14px] rounded-pildora bg-exito">
                        <Ionicons name="logo-whatsapp" size={18} color={colores.blanco} />
                        <Text className="text-[13.5px] font-extrabold text-white">Recordar</Text>
                      </Pulsa>
                    )}
                  </View>
                </View>
              ))}
            </Hoja>
          </Aparece>
        </>
      )}
      {datos?.cancelados ? <Text className="text-center text-[12.5px] text-gris dark:text-noche-gris">{cantidad(datos.cancelados, 'turno cancelado', 'turnos cancelados')} no aparecen: {MENSAJE_RP03.toLowerCase()}</Text> : null}
    </Pantalla>
  );
}
