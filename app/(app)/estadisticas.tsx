import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { Anillo, GraficoBarras, GraficoDona, type Porcion } from '../../src/components/graficos';
import { Aparece, Aviso, BotonRedondo, Cargando, Contador, EncabezadoApp, Hoja, IconoMarca, Pantalla, Rejilla, Restringido, TituloSeccion, useDialogos } from '../../src/components/ui';
import { datosEstadisticas } from '../../src/db/estadisticas';
import { useDatos } from '../../src/hooks/useDatos';
import { ingresosPorMes, porEstado, porMes, porProfesional, serviciosTop, tasaAusencias } from '../../src/lib/estadisticas';
import { hoyISO, sumarDias } from '../../src/lib/fechas';
import { formatearMontoCorto } from '../../src/lib/format';
import { volver } from '../../src/lib/navegacion';
import { compartirTexto } from '../../src/lib/compartir';
import { vacios } from '../../src/ui/imagenes';
import { useDisposicion } from '../../src/ui/responsivo';
import { colores, espacios } from '../../src/ui/tokens';
import { Text } from '../../src/components/ui/Texto';

const COLOR_TURNO: Record<string, string> = {
  pendiente: colores.aviso,
  confirmado: colores.secundario,
  atendido: colores.exito,
  ausente: colores.peligro,
  cancelado: '#94A3B8',
};

type Periodo = 3 | 6 | 12;

export default function PantallaEstadisticas() {
  return (
    <Restringido accion="verEstadisticas">
      <Estadisticas />
    </Restringido>
  );
}

/** Turnos, ingresos, ausencias, servicios más pedidos y carga por profesional. */
function Estadisticas() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const hoy = hoyISO();
  const { tablet } = useDisposicion();
  const [meses, setMeses] = useState<Periodo>(6);
  const [refrescando, setRefrescando] = useState(false);
  const desde = sumarDias(hoy, -meses * 31);
  const { datos, error, recargar } = useDatos(() => datosEstadisticas(db, desde), [db, desde]);

  if (error) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Estadísticas" onAtras={() => volver(router)} />}>
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      </Pantalla>
    );
  }

  const pasados = datos ? datos.turnos.filter((t) => t.inicio.slice(0, 10) <= hoy) : [];
  const atendidos = pasados.filter((t) => t.estado === 'atendido').length;
  const ausencias = tasaAusencias(pasados);
  const ingresos = datos ? datos.pagos.reduce((s, p) => s + (p.tipo === 'devolucion' ? -p.monto : p.monto), 0) : 0;
  const porciones: Porcion[] = datos ? porEstado(datos.turnos).map((t) => ({ ...t, color: COLOR_TURNO[t.clave] ?? colores.gris })) : [];
  const mensual = datos ? porMes(datos.turnos.filter((t) => t.estado !== 'cancelado').map((t) => t.inicio), hoy, meses) : [];
  const plata = datos ? ingresosPorMes(datos.pagos, hoy, meses) : [];
  const equipo = datos ? porProfesional(datos.turnos) : [];
  const top = datos ? serviciosTop(datos.turnos) : [];
  const huecos = datos ? datos.turnos.filter((t) => t.origen === 'oferta').length : 0;

  function periodo() {
    dialogos.opciones('Período', ([3, 6, 12] as Periodo[]).map((n) => ({ icono: 'calendar', texto: `Últimos ${n} meses`, marcada: meses === n, onPress: () => setMeses(n) })));
  }

  async function compartir() {
    if (!datos) return;
    const texto = [
      `Resumen del negocio, últimos ${meses} meses (TurnoYa)`,
      `Turnos: ${datos.turnos.length} · atendidos: ${atendidos}`,
      `Ausencias: ${ausencias} %`,
      `Ingresos: ${formatearMontoCorto(ingresos)}`,
      `Huecos llenados desde la lista de espera: ${huecos}`,
      ...top.map((x, i) => `${i + 1}. ${x.etiqueta}: ${x.valor}`),
    ].join('\n');
    const r = await compartirTexto(texto, 'Resumen de TurnoYa');
    if (r === 'copiado') dialogos.toast('Resumen copiado para pegar donde quieras', { tipo: 'info' });
  }

  return (
    <Pantalla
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
          titulo="Estadísticas"
          subtitulo={`El negocio en números · ${meses} meses`}
          onAtras={() => volver(router)}
          acciones={
            <>
              <BotonRedondo icono="calendar-outline" etiqueta="Elegir período" onPress={periodo} />
              <BotonRedondo icono="share-social-outline" etiqueta="Compartir resumen" onPress={compartir} />
            </>
          }
        />
      }
    >
      {!datos ? (
        <Cargando />
      ) : datos.turnos.length === 0 ? (
        <Aviso imagen={vacios.agenda} titulo="Sin datos todavía" mensaje="Cuando haya turnos cargados, aquí vas a ver los gráficos." />
      ) : (
        <>
          <Aparece>
            <Rejilla columnas={tablet ? 4 : 2} maximo={4} separacion={espacios.m}>
              <Tarjeta icono="calendar" titulo="Turnos" valor={datos.turnos.length} />
              <Tarjeta icono="checkmark-done" titulo="Atendidos" valor={atendidos} variante="exito" />
              <Tarjeta icono="cash" titulo="Ingresos" valor={ingresos} formato={formatearMontoCorto} variante="oscuro" />
              <Tarjeta icono="sparkles" titulo="Huecos llenados" valor={huecos} variante="acento" />
            </Rejilla>
          </Aparece>

          <Rejilla maximo={2}>
            <Aparece indice={1}>
              <Hoja relleno={espacios.xl} style={estilos.bloque}>
                <TituloSeccion titulo="Asistencia" subtitulo="Turnos que ya pasaron" icono="shield-checkmark" />
                <View className="flex-row items-center gap-[20px]">
                  <Anillo porcentaje={100 - ausencias} etiqueta="Asistencia" />
                  <View style={{ flex: 1, gap: 8 }}>
                    <Dato icono="checkmark-circle" color={colores.exito} texto="Vinieron" valor={atendidos} />
                    <Dato icono="alert-circle" color={colores.peligro} texto="Ausentes" valor={pasados.filter((t) => t.estado === 'ausente').length} />
                  </View>
                </View>
              </Hoja>
            </Aparece>
            <Aparece indice={2}>
              <Hoja relleno={espacios.xl} style={estilos.bloque}>
                <TituloSeccion titulo="Turnos por estado" icono="pie-chart" />
                <GraficoDona datos={porciones} centro={String(datos.turnos.length)} subtitulo="turnos" descripcion="Turnos por estado" />
              </Hoja>
            </Aparece>
            <Aparece indice={3}>
              <Hoja relleno={espacios.xl} style={estilos.bloque}>
                <TituloSeccion titulo="Turnos por mes" subtitulo="Sin contar cancelados" icono="trending-up" accion="Período" onAccion={periodo} />
                <GraficoBarras datos={mensual} descripcion="Turnos por mes" />
              </Hoja>
            </Aparece>
            <Aparece indice={4}>
              <Hoja relleno={espacios.xl} style={estilos.bloque}>
                <TituloSeccion titulo="Ingresos por mes" subtitulo="Cobros y anticipos menos devoluciones" icono="cash" />
                <GraficoBarras datos={plata} descripcion="Ingresos por mes en bolivianos" color={['#A78BFA', '#7C3AED']} />
              </Hoja>
            </Aparece>
            <Aparece indice={5}>
              <Hoja relleno={espacios.xl} style={estilos.bloque}>
                <TituloSeccion titulo="Por profesional" icono="people" />
                <GraficoDona datos={equipo.map((x) => ({ ...x, color: x.color ?? colores.primario }))} centro={String(equipo.length)} subtitulo="personas" descripcion="Turnos por profesional" />
              </Hoja>
            </Aparece>
            <Aparece indice={6}>
              <Hoja relleno={espacios.xl} style={estilos.bloque}>
                <TituloSeccion titulo="Servicios más pedidos" icono="cut" />
                <GraficoBarras datos={top.map((x) => ({ ...x, etiqueta: x.etiqueta.split(' ')[0] }))} descripcion="Servicios más pedidos" />
              </Hoja>
            </Aparece>
          </Rejilla>
        </>
      )}
    </Pantalla>
  );
}

function Tarjeta({ icono, titulo, valor, formato, variante = 'marca' }: { icono: keyof typeof Ionicons.glyphMap; titulo: string; valor: number; formato?: (n: number) => string; variante?: 'marca' | 'acento' | 'oscuro' | 'exito' }) {
  return (
    <Hoja relleno={espacios.l} style={estilos.tarjeta}>
      <IconoMarca icono={icono} tamano={40} variante={variante} />
      <Contador valor={valor} formato={formato} style={estilos.numero} accessibilityLabel={`${titulo}: ${formato ? formato(valor) : valor}`} />
      <Text className="text-[13.5px] text-gris dark:text-noche-gris">{titulo}</Text>
    </Hoja>
  );
}

function Dato({ icono, color, texto, valor }: { icono: keyof typeof Ionicons.glyphMap; color: string; texto: string; valor: number }) {
  return (
    <View className="flex-row items-center gap-[8px]">
      <Ionicons name={icono} size={20} color={color} />
      <Text className="text-[13.5px] text-gris dark:text-noche-gris" style={{ flex: 1 }}>{texto}</Text>
      <Contador valor={valor} style={estilos.valor} />
    </View>
  );
}

const estilos = StyleSheet.create({
  bloque: { gap: espacios.l },
  tarjeta: { gap: 4, minHeight: 130 },
  numero: { fontSize: 28, fontWeight: '900', marginTop: 6 },
  valor: { fontSize: 16, fontWeight: '900' },
});
