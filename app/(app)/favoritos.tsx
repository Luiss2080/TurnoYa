import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { View } from 'react-native';

import { AccionesFila, Aparece, Aviso, BotonContorno, EncabezadoApp, EsqueletoLista, Hoja, Pantalla, Rejilla, useDialogos } from '../../src/components/ui';
import { Text } from '../../src/components/ui/Texto';
import { listarProfesionales } from '../../src/db/catalogo';
import { alternarFavorito, idsFavoritos } from '../../src/db/favoritos';
import { useDatos } from '../../src/hooks/useDatos';
import { volver } from '../../src/lib/navegacion';
import { useSesion } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { colores, espacios } from '../../src/ui/tokens';

/** Profesionales con estrella: salen primero al reservar. Toda la lista para marcar o desmarcar. */
export default function Favoritos() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const cuenta = sesion?.cuentaId ?? 0;
  const { datos, error, recargar } = useDatos(async () => {
    const [lista, ids] = await Promise.all([listarProfesionales(db, true), idsFavoritos(db, cuenta)]);
    return { lista, ids };
  }, [db, cuenta]);

  async function alternar(id: number, nombre: string) {
    const ahora = await alternarFavorito(db, cuenta, id);
    recargar();
    dialogos.toast(ahora ? `${nombre} quedó en favoritos` : `${nombre} salió de favoritos`, {
      accion: 'Deshacer',
      onAccion: async () => {
        await alternarFavorito(db, cuenta, id);
        recargar();
      },
    });
  }

  const marcados = datos ? datos.lista.filter((p) => datos.ids.has(p.id)).length : 0;
  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Favoritos" subtitulo={datos ? `${marcados} con estrella · salen primero al reservar` : 'Cargando…'} onAtras={() => volver(router)} />}>
      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      ) : !datos ? (
        <EsqueletoLista />
      ) : datos.lista.length === 0 ? (
        <Aviso imagen={vacios.favoritos} titulo="Todavía no hay registros" mensaje="Cuando el local cargue a su equipo, podrás marcar a tus profesionales preferidos." />
      ) : (
        <>
          {marcados === 0 ? (
            <Aparece>
              <Aviso plano imagen={vacios.favoritos} titulo="Sin favoritos" mensaje="Toca la estrella de quien te atiende siempre: aparecerá primero al reservar." />
            </Aparece>
          ) : null}
          <Rejilla maximo={2} separacion={espacios.m}>
            {datos.lista.map((p, i) => {
              const fav = datos.ids.has(p.id);
              return (
                <Aparece key={p.id} indice={i}>
                  <Hoja relleno={espacios.m}>
                    <View className="flex-row items-center gap-[12px]">
                      <View className="w-[44px] h-[44px] rounded-[22px] items-center justify-center" style={{ backgroundColor: p.color }}>
                        <Ionicons name="cut" size={20} color={colores.blanco} />
                      </View>
                      <View className="flex-1">
                        <Text className="text-[15.5px] font-extrabold text-tinta dark:text-noche-tinta">{p.nombre}</Text>
                        <Text className="text-[13px] text-gris dark:text-noche-gris">{p.especialidad ?? 'Profesional'}</Text>
                      </View>
                      <AccionesFila acciones={[{ icono: fav ? 'star' : 'star-outline', texto: fav ? `Quitar a ${p.nombre} de favoritos` : `Marcar a ${p.nombre} como favorito`, color: colores.acento, onPress: () => alternar(p.id, p.nombre) }]} />
                    </View>
                    {fav ? <BotonContorno texto="Reservar con este profesional" icono="calendar-outline" onPress={() => router.push({ pathname: '/turno-nuevo', params: { profesional: p.id } })} className="mt-[10px]" /> : null}
                  </Hoja>
                </Aparece>
              );
            })}
          </Rejilla>
        </>
      )}
    </Pantalla>
  );
}
