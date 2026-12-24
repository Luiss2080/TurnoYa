import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { CierreCaja } from '../../src/components/caja/CierreCaja';
import { FormMovimiento } from '../../src/components/caja/FormMovimiento';
import { Aparece, Aviso, BotonRedondo, Restringido, Contador, Deslizable, EncabezadoApp, EsqueletoLista, FilaDato, Hoja, OpcionHoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../../src/components/ui';
import { Text } from '../../src/components/ui/Texto';
import { agregarMovimiento, borrarMovimiento, cerrarCaja, cierreDe, movimientosDelDia, pagosDelDia, reabrirCaja } from '../../src/db/caja';
import { useDatos } from '../../src/hooks/useDatos';
import { aCSV } from '../../src/lib/csv';
import { compartirTexto } from '../../src/lib/compartir';
import { fechaConDia, hoyISO, sumarDias } from '../../src/lib/fechas';
import { formatearMonto, formatearMontoCorto } from '../../src/lib/format';
import { volver } from '../../src/lib/navegacion';
import { resumenCaja, textoMedio, textoTipoPago } from '../../src/lib/pagos';
import { usePermiso, useSesion } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { useTema } from '../../src/ui/tema';
import { colores, espacios } from '../../src/ui/tokens';

/** Caja del día: cobros de turnos, anticipos, devoluciones y movimientos, por medio de pago, con arqueo. */
export default function PantallaCaja() {
  return (
    <Restringido accion="verCaja">
      <Caja />
    </Restringido>
  );
}

function Caja() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const { c } = useTema();
  const puedeCerrar = usePermiso('cerrarCaja');
  const hoy = hoyISO();
  const [fecha, setFecha] = useState(hoy);
  const { datos, error, recargar } = useDatos(async () => {
    const [pagos, movimientos, cierre] = await Promise.all([pagosDelDia(db, fecha), movimientosDelDia(db, fecha), cierreDe(db, fecha)]);
    return { pagos, movimientos, cierre, r: resumenCaja(pagos, movimientos) };
  }, [db, fecha]);

  async function exportar() {
    if (!datos) return;
    const filas = [
      ...datos.pagos.map((p) => [p.fecha.slice(11, 16), textoTipoPago(p.tipo), `${p.cliente} · ${p.servicio}`, textoMedio(p.medio), p.tipo === 'devolucion' ? -p.monto : p.monto]),
      ...datos.movimientos.map((m) => [m.creado.slice(11, 16), m.tipo === 'ingreso' ? 'Ingreso' : 'Egreso', m.concepto, textoMedio(m.medio), m.tipo === 'egreso' ? -m.monto : m.monto]),
    ];
    const r = await compartirTexto(aCSV(['Hora', 'Tipo', 'Detalle', 'Medio', 'Monto Bs'], filas), `Caja del ${fecha}`);
    if (r === 'copiado') dialogos.toast('Caja copiada como CSV', { tipo: 'exito' });
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Caja del día" subtitulo={fechaConDia(fecha).replace(/^./, (x) => x.toUpperCase())} onAtras={() => volver(router)} acciones={<BotonRedondo icono="share-outline" etiqueta="Exportar la caja" onPress={exportar} />} />}>
      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <EsqueletoLista />
      ) : (
        <>
          <Aparece>
            <Hoja acento style={{ gap: espacios.m }}>
              <View className="flex-row items-center justify-between">
                <Flecha delta={-1} etiqueta="Día anterior" fecha={fecha} hoy={hoy} color={c.marca} onCambiar={setFecha} />
                <Text className="text-[13.5px] font-extrabold text-oscuro dark:text-noche-marca">{fecha === hoy ? 'Hoy' : fecha}</Text>
                <Flecha delta={1} etiqueta="Día siguiente" fecha={fecha} hoy={hoy} color={c.marca} onCambiar={setFecha} />
              </View>
              <Text className="text-[13px] font-bold text-gris dark:text-noche-gris">Neto del día</Text>
              <Contador valor={datos.r.neto} formato={formatearMontoCorto} style={{ fontSize: 40, fontWeight: '900' }} accessibilityLabel={`Neto ${formatearMonto(datos.r.neto)}`} />
              <View className="flex-row gap-[8px]">
                <View className="flex-1 rounded-boton p-[10px] bg-rosa-suave dark:bg-noche-suave">
                  <Text className="text-[12px] text-gris dark:text-noche-gris">Entró</Text>
                  <Text className="text-[16px] font-extrabold text-exito-oscuro dark:text-noche-exito-texto">{formatearMontoCorto(datos.r.entradas)}</Text>
                </View>
                <View className="flex-1 rounded-boton p-[10px] bg-rosa-suave dark:bg-noche-suave">
                  <Text className="text-[12px] text-gris dark:text-noche-gris">Salió</Text>
                  <Text className="text-[16px] font-extrabold text-peligro dark:text-noche-peligro">{formatearMontoCorto(datos.r.salidas)}</Text>
                </View>
                <View className="flex-1 rounded-boton p-[10px] bg-rosa-suave dark:bg-noche-suave">
                  <Text className="text-[12px] text-gris dark:text-noche-gris">Anticipos</Text>
                  <Text className="text-[16px] font-extrabold text-tinta dark:text-noche-tinta">{formatearMontoCorto(datos.r.anticipos)}</Text>
                </View>
              </View>
            </Hoja>
          </Aparece>
          <Aparece indice={1}>
            <Hoja style={{ gap: espacios.s }}>
              <TituloSeccion titulo="Por medio de pago" icono="wallet" />
              {datos.r.porMedio.length === 0 ? <Text className="text-[13.5px] text-gris dark:text-noche-gris">Sin movimientos este día.</Text> : datos.r.porMedio.map((m, i) => <FilaDato key={m.valor} etiqueta={m.texto} valor={formatearMonto(m.monto)} separador={i < datos.r.porMedio.length - 1} />)}
            </Hoja>
          </Aparece>
          <Aparece indice={2}>
            <TituloSeccion titulo="Movimientos" subtitulo="Desliza un movimiento manual para borrarlo" icono="list" />
          </Aparece>
          <Aparece indice={2}>
            <Hoja relleno={espacios.m}>
              {datos.pagos.length + datos.movimientos.length === 0 ? (
                <Aviso plano imagen={vacios.caja} titulo="Caja vacía" mensaje="Los anticipos y cobros de los turnos aparecen aquí solos." />
              ) : (
                <>
                  {datos.pagos.map((p, i) => (
                    <View key={`p${p.id}`}>
                      {i > 0 ? <Separador /> : null}
                      <OpcionHoja icono={p.tipo === 'devolucion' ? 'arrow-undo' : 'cut'} variante={p.tipo === 'devolucion' ? 'peligro' : 'marca'} texto={`${p.cliente} · ${p.servicio}`} detalle={`${textoTipoPago(p.tipo)} · ${textoMedio(p.medio)}`} derecha={<Text className="text-[14.5px] font-extrabold text-tinta dark:text-noche-tinta">{p.tipo === 'devolucion' ? '−' : ''}{formatearMontoCorto(p.monto)}</Text>} onPress={() => router.push({ pathname: '/turno/[id]', params: { id: p.turno_id } })} />
                    </View>
                  ))}
                  {datos.movimientos.map((m, i) => (
                    <View key={`m${m.id}`}>
                      {i + datos.pagos.length > 0 ? <Separador /> : null}
                      <Deslizable derecha={datos.cierre ? undefined : { icono: 'trash', texto: 'Borrar', color: colores.peligro, onPress: async () => { await borrarMovimiento(db, m.id); dialogos.toast('Movimiento borrado'); recargar(); } }}>
                        <OpcionHoja icono={m.tipo === 'ingreso' ? 'arrow-down-circle' : 'arrow-up-circle'} variante={m.tipo === 'ingreso' ? 'exito' : 'aviso'} texto={m.concepto} detalle={`${m.tipo === 'ingreso' ? 'Ingreso' : 'Egreso'} · ${textoMedio(m.medio)}`} derecha={<Text className="text-[14.5px] font-extrabold text-tinta dark:text-noche-tinta">{m.tipo === 'egreso' ? '−' : ''}{formatearMontoCorto(m.monto)}</Text>} />
                      </Deslizable>
                    </View>
                  ))}
                </>
              )}
            </Hoja>
          </Aparece>
          {!datos.cierre ? (
            <Aparece indice={3}>
              <Hoja style={{ gap: espacios.m }}>
                <TituloSeccion titulo="Agregar movimiento" icono="add-circle" />
                <FormMovimiento onGuardar={async (m) => { await agregarMovimiento(db, { ...m, fecha }); dialogos.toast('Guardado correctamente.', { tipo: 'exito' }); recargar(); }} />
              </Hoja>
            </Aparece>
          ) : null}
          <Aparece indice={4}>
            <Hoja style={{ gap: espacios.m }}>
              <TituloSeccion titulo={datos.cierre ? 'Caja cerrada' : 'Cerrar la caja'} subtitulo="Arqueo del efectivo" icono="lock-closed" />
              <CierreCaja
                esperado={datos.r.efectivo}
                cierre={datos.cierre}
                puedeCerrar={puedeCerrar}
                onCerrar={async (contado, nota) => { await cerrarCaja(db, { fecha, esperado: datos.r.efectivo, contado, nota, por: sesion?.nombre ?? 'TurnoYa' }); dialogos.toast('Caja cerrada', { tipo: 'exito' }); recargar(); }}
                onReabrir={async () => { if (await dialogos.confirmar({ titulo: '¿Reabrir la caja?', mensaje: 'Se borra el arqueo de este día.', tipo: 'aviso' })) { await reabrirCaja(db, fecha); recargar(); } }}
              />
            </Hoja>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}

/** Flecha para pasar al día anterior o siguiente (no deja ir al futuro). */
function Flecha({ delta, etiqueta, fecha, hoy, color, onCambiar }: { delta: number; etiqueta: string; fecha: string; hoy: string; color: string; onCambiar: (f: string) => void }) {
  const tope = delta > 0 && fecha >= hoy;
  return (
    <Pressable disabled={tope} onPress={() => onCambiar(sumarDias(fecha, delta))} accessibilityRole="button" accessibilityLabel={etiqueta} className={`w-[44px] h-[44px] rounded-[22px] bg-rosa-suave dark:bg-noche-suave items-center justify-center ${tope ? 'opacity-40' : ''}`}>
      <Ionicons name={delta < 0 ? 'chevron-back' : 'chevron-forward'} size={20} color={color} />
    </Pressable>
  );
}
