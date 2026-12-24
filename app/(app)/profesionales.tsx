import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { View } from 'react-native';

import { Aparece, Aviso, BotonRedondo, Chip, EncabezadoApp, EsqueletoLista, Hoja, Pantalla, Pulsa, Rejilla } from '../../src/components/ui';
import { Text } from '../../src/components/ui/Texto';
import { listarProfesionales, todosLosHorarios } from '../../src/db/catalogo';
import { useDatos } from '../../src/hooks/useDatos';
import { DIAS_SEMANA } from '../../src/lib/agenda';
import { volver } from '../../src/lib/navegacion';
import { usePermiso } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { colores, espacios } from '../../src/ui/tokens';

/** Equipo del local con sus días y horarios de atención. */
export default function Profesionales() {
  const db = useSQLiteContext();
  const router = useRouter();
  const editar = usePermiso('gestionarCatalogo');
  const { datos, error, recargar } = useDatos(async () => ({ lista: await listarProfesionales(db), horarios: await todosLosHorarios(db) }), [db]);

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Profesionales" subtitulo="Equipo y horarios de atención" onAtras={() => volver(router)} acciones={editar ? <BotonRedondo icono="person-add-outline" etiqueta="Profesional nuevo" onPress={() => router.push('/profesional-form')} /> : undefined} />}>
      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <EsqueletoLista />
      ) : datos.lista.length === 0 ? (
        <Aviso imagen={vacios.profesionales} titulo="Todavía no hay registros" mensaje="Carga a cada profesional con los días y horas en que atiende." accion={editar ? 'Agregar profesional' : undefined} onAccion={() => router.push('/profesional-form')} />
      ) : (
        <Aparece>
          <Rejilla separacion={espacios.m}>
            {datos.lista.map((p) => {
              const dias = DIAS_SEMANA.filter((d) => datos.horarios.some((h) => h.profesional_id === p.id && h.dia_semana === d.valor));
              return (
                <Hoja key={p.id} relleno={espacios.m}>
                  <Pulsa onPress={editar ? () => router.push({ pathname: '/profesional-form', params: { id: p.id } }) : () => undefined} accessibilityLabel={`${p.nombre}, ${p.especialidad ?? ''}`}>
                    <View className="flex-row items-center gap-[12px]">
                      <View className="w-[48px] h-[48px] rounded-[24px] items-center justify-center" style={{ backgroundColor: p.color }}>
                        <Ionicons name="cut" size={22} color={colores.blanco} />
                      </View>
                      <View className="flex-1">
                        <Text className="text-[16px] font-extrabold text-tinta dark:text-noche-tinta">{p.nombre}</Text>
                        <Text className="text-[13px] text-gris dark:text-noche-gris">{p.especialidad ?? 'Profesional'}</Text>
                      </View>
                      {p.activo ? null : <Chip texto="Inactivo" tono="neutro" />}
                    </View>
                    <View className="flex-row flex-wrap gap-[6px] mt-[10px]">
                      {dias.length ? dias.map((d) => <Chip key={d.valor} texto={d.corto} tono="info" />) : <Chip texto="Sin horario" tono="aviso" icono="warning" />}
                    </View>
                  </Pulsa>
                </Hoja>
              );
            })}
          </Rejilla>
        </Aparece>
      )}
    </Pantalla>
  );
}
