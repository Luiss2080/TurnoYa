import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useMemo, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { Aparece, Aviso, BotonRedondo, Buscador, Chips, EncabezadoApp, EsqueletoLista, Hoja, Pantalla, Pulsa, Separador, TituloSeccion, useDialogos, VerMas } from '../../src/components/ui';
import { Text } from '../../src/components/ui/Texto';
import { listarActividad, type Actividad } from '../../src/db/actividad';
import { useDatos } from '../../src/hooks/useDatos';
import { useTanda } from '../../src/hooks/useTanda';
import { compartirTexto } from '../../src/lib/compartir';
import { hoyISO, sumarDias } from '../../src/lib/fechas';
import { agruparPorFecha, filtrarHistorial, FILTROS_HISTORIAL, TEXTO_ACCION, textoAccion, type FiltroHistorial } from '../../src/lib/historial';
import { volver } from '../../src/lib/navegacion';
import { filtroCliente, useSesion } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { useTema } from '../../src/ui/tema';
import { colores, espacios } from '../../src/ui/tokens';

const local = (iso: string) => {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

/** Historial de actividad: reservas, reprogramaciones, pagos y cancelaciones, con filtros y búsqueda. */
export default function Historial() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const { c } = useTema();
  const cliente = filtroCliente(useSesion());
  const [filtro, setFiltro] = useState<FiltroHistorial>('todo');
  const [busqueda, setBusqueda] = useState('');
  const [refrescando, setRefrescando] = useState(false);
  const hoy = hoyISO();
  const { datos, error, recargar } = useDatos(async () => (await listarActividad(db, cliente)).map((a) => ({ ...a, fecha: local(a.fecha) })), [db, cliente]);
  const lista = useMemo(() => filtrarHistorial(datos ?? [], filtro, busqueda), [datos, filtro, busqueda]);
  const { visibles, quedan, verMas } = useTanda(lista, `${filtro}|${busqueda}`);
  const grupos = agruparPorFecha(visibles, hoy, sumarDias(hoy, -1), (a: Actividad) => a.fecha);

  async function compartir() {
    const texto = ['Historial (TurnoYa)', ...lista.map((a) => `${a.fecha} · ${textoAccion(a.accion)} · ${a.cliente ?? ''} · ${a.detalle}`)].join('\n');
    const r = await compartirTexto(texto, 'Historial');
    if (r === 'copiado') dialogos.toast('Historial copiado para pegar donde quieras', { tipo: 'info' });
  }

  return (
    <Pantalla
      refreshControl={<RefreshControl refreshing={refrescando} tintColor={colores.secundario} colors={[colores.secundario]} onRefresh={async () => { setRefrescando(true); await recargar(); setRefrescando(false); }} />}
      encabezado={<EncabezadoApp titulo={cliente === null ? 'Historial' : 'Mi historial'} subtitulo="Reservas, cambios, pagos y cancelaciones" onAtras={() => volver(router)} acciones={<BotonRedondo icono="share-social-outline" etiqueta="Compartir historial" onPress={compartir} />} />}
    >
      <Aparece>
        <Hoja style={{ gap: espacios.m }}>
          <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar por cliente, servicio o detalle" />
          <Chips<FiltroHistorial> etiqueta="Mostrar" valor={filtro} onCambiar={setFiltro} opciones={FILTROS_HISTORIAL.map((f) => ({ valor: f.valor, texto: f.texto }))} />
        </Hoja>
      </Aparece>
      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      ) : !datos ? (
        <EsqueletoLista />
      ) : lista.length === 0 ? (
        <Aviso imagen={busqueda ? vacios.busqueda : vacios.historial} titulo={busqueda ? 'Sin resultados' : 'Todavía no hay registros'} mensaje={busqueda ? 'Prueba con otra palabra.' : 'Cada reserva, cambio, pago o cancelación queda anotada aquí.'} />
      ) : (
        <>
          {grupos.map((g, k) => (
            <View key={g.fecha} style={{ gap: espacios.s }}>
              <Aparece indice={k + 1}>
                <TituloSeccion titulo={g.titulo} icono="calendar" />
              </Aparece>
              <Aparece indice={k + 1}>
                <Hoja relleno={espacios.m}>
                  {g.items.map((a, i) => (
                    <View key={a.id}>
                      {i > 0 ? <Separador /> : null}
                      <Pulsa onPress={a.turno_id ? () => router.push({ pathname: '/turno/[id]', params: { id: a.turno_id! } }) : () => undefined} accessibilityLabel={`${textoAccion(a.accion)}: ${a.detalle}`}>
                        <View className="flex-row items-center gap-[12px] py-[10px]">
                          <View className="w-[40px] h-[40px] rounded-icono bg-rosa-claro dark:bg-noche-rosa items-center justify-center">
                            <Ionicons name={(TEXTO_ACCION[a.accion]?.icono ?? 'ellipse-outline') as keyof typeof Ionicons.glyphMap} size={20} color={c.marca} />
                          </View>
                          <View className="flex-1">
                            <Text className="text-[15px] font-extrabold text-tinta dark:text-noche-tinta" numberOfLines={1}>
                              {textoAccion(a.accion)}{a.cliente && cliente === null ? ` · ${a.cliente}` : ''}
                            </Text>
                            <Text className="text-[13px] text-gris dark:text-noche-gris" numberOfLines={2}>
                              {a.fecha.slice(11)} · {a.detalle}{a.por ? ` · ${a.por}` : ''}
                            </Text>
                          </View>
                        </View>
                      </Pulsa>
                    </View>
                  ))}
                </Hoja>
              </Aparece>
            </View>
          ))}
          <VerMas quedan={quedan} onPress={verMas} />
        </>
      )}
    </Pantalla>
  );
}
