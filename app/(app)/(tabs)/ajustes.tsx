import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { View } from 'react-native';

import { Aparece, Avatar, BotonContorno, EncabezadoApp, Hoja, OpcionHoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../../../src/components/ui';
import { datosNegocio } from '../../../src/db/ajustes';
import { useDatos } from '../../../src/hooks/useDatos';
import { useFotoPerfil } from '../../../src/hooks/useFotoPerfil';
import { etiquetaRol } from '../../../src/lib/roles';
import { cerrarSesion, usePermiso, useSesion } from '../../../src/lib/sesion';
import { espacios } from '../../../src/ui/tokens';
import { Text } from '../../../src/components/ui/Texto';

export default function Ajustes() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const equipo = usePermiso('gestionarEquipo');
  const negocio = usePermiso('datosNegocio');
  const respaldo = usePermiso('respaldo');
  const caja = usePermiso('verCaja');
  const personal = sesion?.rol !== 'cliente';
  const { datos } = useDatos(() => datosNegocio(db), [db]);
  const foto = useFotoPerfil();

  async function salir() {
    const ok = await dialogos.confirmar({ titulo: '¿Cerrar sesión?', mensaje: 'Los datos quedan guardados en este teléfono.', icono: 'log-out-outline', textoAceptar: 'Cerrar sesión' });
    if (ok) await cerrarSesion();
  }

  return (
    <Pantalla
      conBarraInferior
      encabezado={
        <EncabezadoApp
          izquierda={<Avatar nombre={sesion?.nombre ?? '?'} foto={foto} tamano={52} claro />}
          antetitulo="Ajustes"
          titulo={sesion?.nombre ?? ''}
          subtitulo={sesion ? `@${sesion.usuario} · ${etiquetaRol(sesion.rol)}` : undefined}
        />
      }
    >
      <Aparece>
        <Hoja acento relleno={espacios.xl} style={{ gap: 4 }}>
          <Text className="text-[12px] text-gris dark:text-noche-gris font-extrabold uppercase tracking-[0.5px]">Negocio</Text>
          <Text className="text-[22px] font-black text-tinta dark:text-noche-tinta">{datos?.nombre ?? '…'}</Text>
          <Text className="text-[13.5px] text-gris dark:text-noche-gris">{[datos?.telefono && `Tel. ${datos.telefono}`, datos?.direccion].filter(Boolean).join(' · ') || 'Completa los datos para los mensajes de WhatsApp'}</Text>
          {sesion && sesion.rol !== 'dueno' ? <Text className="text-[13.5px] text-gris dark:text-noche-gris">Titular: {sesion.titular}</Text> : null}
        </Hoja>
      </Aparece>

      <Aparece indice={1}>
        <TituloSeccion titulo="Cuenta" icono="person-circle" />
      </Aparece>
      <Aparece indice={2}>
        <Hoja relleno={espacios.m}>
          <OpcionHoja icono="person-circle" texto="Mi perfil" detalle="Foto, nombre y seguridad" onPress={() => router.push('/perfil')} />
          <Separador />
          <OpcionHoja icono="options" texto="Preferencias" detalle="Tema claro u oscuro, tamaño del texto y avisos" onPress={() => router.push('/preferencias')} />
          <Separador />
          <OpcionHoja icono="key" texto="Cambiar contraseña" detalle="Pide la actual por seguridad" onPress={() => router.push('/cambiar-clave')} />
          {equipo ? (
            <>
              <Separador />
              <OpcionHoja icono="people" texto="Equipo y accesos" detalle="Profesionales y clientes que entran al negocio" onPress={() => router.push('/equipo')} />
            </>
          ) : null}
        </Hoja>
      </Aparece>

      {personal ? (
        <>
          <Aparece indice={3}>
            <TituloSeccion titulo="Negocio" icono="storefront" />
          </Aparece>
          <Aparece indice={4}>
            <Hoja relleno={espacios.m}>
              {negocio ? (
                <>
                  <OpcionHoja icono="business" texto="Datos del negocio" detalle="Nombre, anticipo y mensajes de WhatsApp" onPress={() => router.push('/negocio')} />
                  <Separador />
                </>
              ) : null}
              <OpcionHoja icono="cut" texto="Servicios" detalle="Duración y precio de cada servicio" onPress={() => router.push('/servicios')} />
              <Separador />
              <OpcionHoja icono="people" texto="Profesionales" detalle="Equipo y horarios de atención" onPress={() => router.push('/profesionales')} />
              <Separador />
              <OpcionHoja icono="logo-whatsapp" texto="Recordatorios" detalle="Confirma por WhatsApp los turnos de mañana" onPress={() => router.push('/recordatorios')} />
              <Separador />
              <OpcionHoja icono="hourglass" texto="Lista de espera" detalle="Quién espera un hueco y ofertas enviadas" onPress={() => router.push('/espera')} />
              {caja ? (
                <>
                  <Separador />
                  <OpcionHoja icono="cash" texto="Caja del día" detalle="Cobros, anticipos y arqueo" onPress={() => router.push('/caja')} />
                </>
              ) : null}
            </Hoja>
          </Aparece>
        </>
      ) : (
        <>
          <Aparece indice={3}>
            <TituloSeccion titulo="Mis turnos" icono="calendar" />
          </Aparece>
          <Aparece indice={4}>
            <Hoja relleno={espacios.m}>
              <OpcionHoja icono="hourglass" texto="Avísame si se libera" detalle="Anótate en la lista de espera" onPress={() => router.push('/espera-nueva')} />
              <Separador />
              <OpcionHoja icono="list" texto="Mis listas de espera" detalle="Dónde estás anotado" onPress={() => router.push('/espera')} />
            </Hoja>
          </Aparece>
        </>
      )}

      {respaldo ? (
        <>
          <Aparece indice={5}>
            <TituloSeccion titulo="Datos" icono="server" />
          </Aparece>
          <Aparece indice={6}>
            <Hoja relleno={espacios.m}>
              <OpcionHoja icono="cloud-download" texto="Respaldo y restauración" detalle="Guardar todo el negocio en un archivo o recuperarlo" onPress={() => router.push('/respaldo')} />
            </Hoja>
          </Aparece>
        </>
      ) : null}

      <Aparece indice={7}>
        <TituloSeccion titulo="Más" icono="apps" />
      </Aparece>
      <Aparece indice={8}>
        <Hoja relleno={espacios.m}>
          <OpcionHoja icono="notifications-circle" texto="Avisos" detalle="Turnos, cambios y respuestas dentro de la app" onPress={() => router.push('/notificaciones')} />
          <Separador />
          {personal ? (
            <>
              <OpcionHoja icono="bar-chart" texto="Estadísticas" detalle="Turnos, ingresos, ausencias y servicios más pedidos" onPress={() => router.push('/estadisticas')} />
              <Separador />
            </>
          ) : null}
          <OpcionHoja icono="time" texto="Historial" detalle="Reservas, cambios, pagos y cancelaciones" onPress={() => router.push('/historial')} />
          <Separador />
          <OpcionHoja icono="star" texto="Favoritos" detalle="Profesionales con estrella" variante="acento" onPress={() => router.push('/favoritos')} />
          <Separador />
          <OpcionHoja icono="help-buoy" texto="Ayuda y reclamos" detalle="Preguntas frecuentes, contacto y seguimiento" onPress={() => router.push('/ayuda')} />
          <Separador />
          <OpcionHoja icono="information-circle" texto="Acerca de TurnoYa" detalle="Versión, términos y privacidad" variante="oscuro" onPress={() => router.push('/acerca')} />
        </Hoja>
      </Aparece>

      <Aparece indice={9}>
        <View style={{ gap: espacios.s }}>
          <BotonContorno texto="Cerrar sesión" icono="log-out-outline" peligro onPress={salir} />
          <Text className="text-center text-[12px] text-gris dark:text-noche-gris">TurnoYa 1.0 · funciona sin internet</Text>
        </View>
      </Aparece>
    </Pantalla>
  );
}
