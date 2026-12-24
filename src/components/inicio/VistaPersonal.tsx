import { useRouter } from 'expo-router';
import { Image, View } from 'react-native';

import { AccesoRapido, Aparece, Aviso, Contador, Hoja, OpcionHoja, Separador, TituloSeccion } from '../ui';
import { Text } from '../ui/Texto';
import { FilaTurno } from '../turnos';
import { textoRubro } from '../../lib/catalogo';
import { fechaConDia } from '../../lib/fechas';
import { formatearMontoCorto } from '../../lib/format';
import { marca, vacios } from '../../ui/imagenes';
import { colores, espacios } from '../../ui/tokens';
import type { DatosInicio } from './cargarInicio';
import { estilosInicio as estilos } from './estilos';
import { Pastilla } from './Pastilla';

/** Inicio del encargado y del profesional: el día, accesos y los turnos de hoy. */
export function VistaPersonal({ datos, hoy, verCaja }: { datos: DatosInicio; hoy: string; verCaja: boolean }) {
  const router = useRouter();
  const sinCatalogo = datos.profesionales.length === 0;
  return (
    <>
      <Aparece>
        <Hoja acento relleno={espacios.xl} style={{ gap: espacios.m }}>
          <View className="flex-row items-center gap-[12px]">
            <Image source={marca.icono} style={estilos.logo} accessibilityIgnoresInvertColors />
            <View style={{ flex: 1 }}>
              <Text className="text-[20px] font-black text-tinta dark:text-noche-tinta" numberOfLines={1}>
                {datos.negocio.nombre}
              </Text>
              <Text className="text-[13.5px] text-gris dark:text-noche-gris">
                {textoRubro(datos.negocio.rubro)} · {fechaConDia(hoy)}
              </Text>
            </View>
          </View>
          <View className="flex-row items-center gap-[12px]">
            <Contador valor={datos.abiertosHoy.length} style={estilos.numero} accessibilityLabel={`${datos.abiertosHoy.length} turnos por atender hoy`} />
            <Text className="text-[15px] font-bold text-gris dark:text-noche-gris leading-[20px]">
              turnos por{'\n'}atender hoy
            </Text>
          </View>
          <View className="flex-row gap-[8px] flex-wrap">
            <Pastilla icono="logo-whatsapp" color={colores.exito} etiqueta="Recordar" valor={datos.porRecordar.length} onPress={() => router.push('/recordatorios')} />
            <Pastilla icono="hourglass" color={colores.acento} etiqueta="En espera" valor={datos.espera.length} onPress={() => router.push('/espera')} />
            {verCaja ? <Pastilla icono="cash" color={colores.secundario} etiqueta="Caja hoy" valor={formatearMontoCorto(datos.caja.neto)} onPress={() => router.push('/caja')} /> : null}
          </View>
        </Hoja>
      </Aparece>

      <Aparece indice={1} className="flex-row gap-[12px]">
        <AccesoRapido icono="add-circle" titulo="Turno" subtitulo="reservar" onPress={() => router.push('/turno-nuevo')} />
        <AccesoRapido icono="calendar" titulo="Agenda" subtitulo="día y semana" onPress={() => router.push('/agenda')} />
        <AccesoRapido icono="logo-whatsapp" titulo="Recordar" subtitulo="los de mañana" variante="acento" onPress={() => router.push('/recordatorios')} />
      </Aparece>
      <Aparece indice={2} className="flex-row gap-[12px]">
        <AccesoRapido icono="cash" titulo="Caja" subtitulo="del día" variante="oscuro" onPress={() => router.push('/caja')} />
        <AccesoRapido icono="hourglass" titulo="Espera" subtitulo="y huecos" variante="oscuro" onPress={() => router.push('/espera')} />
        <AccesoRapido icono="cut" titulo="Servicios" subtitulo="y precios" variante="oscuro" onPress={() => router.push('/servicios')} />
      </Aparece>
      <Aparece indice={2} className="flex-row gap-[12px]">
        <AccesoRapido icono="bar-chart" titulo="Estadísticas" subtitulo="con gráficos" onPress={() => router.push('/estadisticas')} />
        <AccesoRapido icono="time" titulo="Historial" subtitulo="de actividad" onPress={() => router.push('/historial')} />
        <AccesoRapido icono="people-circle" titulo="Equipo" subtitulo="y horarios" variante="acento" onPress={() => router.push('/profesionales')} />
      </Aparece>

      {sinCatalogo ? (
        <Aparece indice={3}>
          <Aviso
            imagen={vacios.profesionales}
            titulo="¡Bienvenida a TurnoYa!"
            mensaje="Empieza cargando a tu equipo con sus horarios y tus servicios con su precio. Después ya puedes dar turnos."
            accion="Agregar un profesional"
            iconoAccion="add-circle-outline"
            onAccion={() => router.push('/profesional-form')}
          />
        </Aparece>
      ) : (
        <>
          {datos.huecos > 0 ? (
            <Aparece indice={3}>
              <Hoja relleno={espacios.m}>
                <OpcionHoja icono="sparkles" variante="acento" texto={`${datos.huecos} ${datos.huecos === 1 ? 'hueco liberado' : 'huecos liberados'}`} detalle="Ofrécelos a la lista de espera" onPress={() => router.push('/espera')} />
              </Hoja>
            </Aparece>
          ) : null}
          <Aparece indice={3}>
            <TituloSeccion titulo="Turnos de hoy" subtitulo={`${datos.turnosHoy.length} en la agenda`} icono="today" accion="Agenda" onAccion={() => router.push('/agenda')} />
          </Aparece>
          <Aparece indice={4}>
            <Hoja relleno={espacios.m}>
              {datos.turnosHoy.length === 0 ? (
                <Aviso plano imagen={vacios.agenda} titulo="Día libre" mensaje="No hay turnos para hoy. Toca «Turno» para dar el primero." />
              ) : (
                datos.turnosHoy.slice(0, 8).map((t, i) => (
                  <View key={t.id}>
                    {i > 0 ? <Separador /> : null}
                    <FilaTurno t={t} onPress={() => router.push({ pathname: '/turno/[id]', params: { id: t.id } })} />
                  </View>
                ))
              )}
            </Hoja>
          </Aparece>
        </>
      )}
    </>
  );
}
