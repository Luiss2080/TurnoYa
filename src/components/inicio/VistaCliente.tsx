import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Image, View } from 'react-native';

import { AccesoRapido, Aparece, Aviso, BotonDegradado, Hoja, Separador, TituloSeccion } from '../ui';
import { Text } from '../ui/Texto';
import { ChipEstado, FilaTurno } from '../turnos';
import { textoCuando } from '../../lib/turnos';
import { marca, vacios } from '../../ui/imagenes';
import { colores, espacios } from '../../ui/tokens';
import type { DatosInicio } from './cargarInicio';
import { estilosInicio as estilos } from './estilos';

/** Inicio del cliente: su próximo turno, accesos y el equipo del local. */
export function VistaCliente({ datos }: { datos: DatosInicio }) {
  const router = useRouter();
  const proximo = datos.proximos[0];
  const equipo = [...datos.profesionales].sort((a, b) => Number(datos.favoritos.has(b.id)) - Number(datos.favoritos.has(a.id)));
  return (
    <>
      <Aparece>
        <Hoja acento relleno={espacios.xl} style={{ gap: espacios.m }}>
          <View className="flex-row items-center gap-[12px]">
            <Image source={marca.icono} style={estilos.logo} accessibilityIgnoresInvertColors />
            <View style={{ flex: 1 }}>
              <Text className="text-[20px] font-black text-tinta dark:text-noche-tinta">Tus turnos</Text>
              <Text className="text-[13.5px] text-gris dark:text-noche-gris" numberOfLines={1}>
                En {datos.negocio.nombre}
              </Text>
            </View>
          </View>
          {proximo ? (
            <View className="bg-rosa-suave dark:bg-noche-suave rounded-boton p-[14px] border border-borde-rosa dark:border-noche-borde gap-[6px]">
              <Text className="text-[12px] font-extrabold text-oscuro dark:text-noche-marca uppercase tracking-[0.4px]">Próximo turno</Text>
              <Text className="text-[17px] font-extrabold text-tinta dark:text-noche-tinta">{proximo.servicio}</Text>
              <View className="flex-row items-center gap-[6px]">
                <Ionicons name="time-outline" size={16} color={colores.secundario} />
                <Text className="text-[14px] text-tinta dark:text-noche-tinta flex-1">{textoCuando(proximo.inicio)}</Text>
              </View>
              <View className="flex-row items-center gap-[6px]">
                <Ionicons name="person-outline" size={16} color={colores.secundario} />
                <Text className="text-[14px] text-tinta dark:text-noche-tinta flex-1">Con {proximo.profesional}</Text>
                <ChipEstado estado={proximo.estado} />
              </View>
              <BotonDegradado texto="Ver o cambiar" icono="create-outline" onPress={() => router.push({ pathname: '/turno/[id]', params: { id: proximo.id } })} className="mt-[6px]" />
            </View>
          ) : (
            <Aviso plano imagen={vacios.agenda} titulo="Sin turnos reservados" mensaje="Elige servicio, profesional y una hora libre en segundos." accion="Reservar ahora" iconoAccion="add-circle-outline" onAccion={() => router.push('/turno-nuevo')} />
          )}
        </Hoja>
      </Aparece>

      <Aparece indice={1} className="flex-row gap-[12px]">
        <AccesoRapido icono="add-circle" titulo="Reservar" subtitulo="un turno" onPress={() => router.push('/turno-nuevo')} />
        <AccesoRapido icono="calendar" titulo="Mis turnos" subtitulo="próximos" onPress={() => router.push('/agenda')} />
        <AccesoRapido icono="hourglass" titulo="Avísame" subtitulo="si se libera" variante="acento" onPress={() => router.push('/espera-nueva')} />
      </Aparece>
      <Aparece indice={2} className="flex-row gap-[12px]">
        <AccesoRapido icono="time" titulo="Historial" subtitulo="de visitas" variante="oscuro" onPress={() => router.push('/clientes')} />
        <AccesoRapido icono="star" titulo="Favoritos" subtitulo="profesionales" variante="oscuro" onPress={() => router.push('/favoritos')} />
        <AccesoRapido icono="help-buoy" titulo="Ayuda" subtitulo="y reclamos" variante="oscuro" onPress={() => router.push('/ayuda')} />
      </Aparece>

      {datos.proximos.length > 1 ? (
        <>
          <Aparece indice={3}>
            <TituloSeccion titulo="Más turnos reservados" icono="calendar" accion="Ver todos" onAccion={() => router.push('/agenda')} />
          </Aparece>
          <Aparece indice={3}>
            <Hoja relleno={espacios.m}>
              {datos.proximos.slice(1, 5).map((t, i) => (
                <View key={t.id}>
                  {i > 0 ? <Separador /> : null}
                  <FilaTurno t={t} conFecha sinCliente onPress={() => router.push({ pathname: '/turno/[id]', params: { id: t.id } })} />
                </View>
              ))}
            </Hoja>
          </Aparece>
        </>
      ) : null}

      <Aparece indice={4}>
        <TituloSeccion titulo="Nuestro equipo" subtitulo="Toca la estrella en Favoritos" icono="people" accion="Favoritos" onAccion={() => router.push('/favoritos')} />
      </Aparece>
      <Aparece indice={4}>
        <Hoja relleno={espacios.m}>
          {equipo.length === 0 ? (
            <Aviso plano imagen={vacios.profesionales} mensaje="El local todavía no cargó a su equipo." />
          ) : (
            equipo.map((p, i) => (
              <View key={p.id}>
                {i > 0 ? <Separador /> : null}
                <View className="flex-row items-center gap-[12px] py-[10px]">
                  <View className="w-[44px] h-[44px] rounded-[22px] items-center justify-center" style={{ backgroundColor: p.color }}>
                    <Ionicons name="cut" size={20} color={colores.blanco} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-[15.5px] font-extrabold text-tinta dark:text-noche-tinta">{p.nombre}</Text>
                    <Text className="text-[13px] text-gris dark:text-noche-gris">{p.especialidad ?? 'Profesional'}</Text>
                  </View>
                  {datos.favoritos.has(p.id) ? <Ionicons name="star" size={20} color={colores.aviso} accessibilityLabel="Favorito" /> : null}
                </View>
              </View>
            ))
          )}
        </Hoja>
      </Aparece>
    </>
  );
}
