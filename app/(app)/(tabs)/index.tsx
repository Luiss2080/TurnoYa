import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Pressable, RefreshControl } from 'react-native';

import { cargarInicio } from '../../../src/components/inicio/cargarInicio';
import { VistaCliente } from '../../../src/components/inicio/VistaCliente';
import { VistaPersonal } from '../../../src/components/inicio/VistaPersonal';
import { Avatar, Aviso, BotonRedondo, EncabezadoApp, EsqueletoLista, Pantalla, useDialogos } from '../../../src/components/ui';
import { useDatos } from '../../../src/hooks/useDatos';
import { useFotoPerfil } from '../../../src/hooks/useFotoPerfil';
import { hoyISO } from '../../../src/lib/fechas';
import { saludoPorHora } from '../../../src/lib/format';
import { etiquetaRol } from '../../../src/lib/roles';
import { cerrarSesion, usePermiso, useSesion } from '../../../src/lib/sesion';
import { vacios } from '../../../src/ui/imagenes';
import { colores } from '../../../src/ui/tokens';

export default function Inicio() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const verCaja = usePermiso('verCaja');
  const hoy = hoyISO();
  const foto = useFotoPerfil();
  const [refrescando, setRefrescando] = useState(false);
  const { datos, error, recargar } = useDatos(() => cargarInicio(db, hoy, sesion), [db, hoy, sesion]);

  async function salir() {
    const ok = await dialogos.confirmar({ titulo: '¿Cerrar sesión?', mensaje: 'Los datos quedan guardados en este teléfono.', icono: 'log-out-outline' });
    if (ok) await cerrarSesion();
  }

  const nombre = sesion?.nombre ?? '';
  return (
    <Pantalla
      conBarraInferior
      solape={36}
      refreshControl={
        <RefreshControl
          refreshing={refrescando}
          tintColor={colores.secundario}
          colors={[colores.secundario]}
          onRefresh={async () => {
            setRefrescando(true);
            await recargar();
            setRefrescando(false);
          }}
        />
      }
      encabezado={
        <EncabezadoApp
          solape={36}
          izquierda={
            <Pressable onPress={() => router.push('/perfil')} accessibilityRole="button" accessibilityLabel="Mi perfil">
              <Avatar nombre={nombre || '?'} foto={foto} tamano={52} claro />
            </Pressable>
          }
          antetitulo={`${saludoPorHora(new Date().getHours())} · @${sesion?.usuario ?? ''}`}
          titulo={nombre}
          subtitulo={sesion ? (sesion.rol === 'dueno' ? datos?.negocio.nombre ?? etiquetaRol(sesion.rol) : `${etiquetaRol(sesion.rol)} · ${datos?.negocio.nombre ?? ''}`) : undefined}
          acciones={
            <>
              <BotonRedondo icono="notifications-outline" etiqueta="Avisos" contador={datos?.noLeidos} onPress={() => router.push('/notificaciones')} />
              <BotonRedondo icono="log-out-outline" etiqueta="Cerrar sesión" onPress={salir} />
            </>
          }
        />
      }
    >
      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Revisa el espacio del teléfono e inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      ) : !datos ? (
        <EsqueletoLista />
      ) : sesion?.rol === 'cliente' ? (
        <VistaCliente datos={datos} />
      ) : (
        <VistaPersonal datos={datos} hoy={hoy} verCaja={verCaja} />
      )}
    </Pantalla>
  );
}
