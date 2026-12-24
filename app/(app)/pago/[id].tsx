import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';

import { Aparece, Aviso, BotonDegradado, Campo, Chips, EncabezadoApp, EsqueletoLista, FilaDato, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../../src/components/ui';
import { obtenerTurno, pagosDe, registrarPago } from '../../../src/db/turnos';
import { useDatos } from '../../../src/hooks/useDatos';
import { formatearMonto } from '../../../src/lib/format';
import { volver } from '../../../src/lib/navegacion';
import { cuentaTurno, leerMonto, MEDIOS_PAGO, validarMonto, type MedioPago } from '../../../src/lib/pagos';
import { useSesion } from '../../../src/lib/sesion';
import { vacios } from '../../../src/ui/imagenes';
import { espacios } from '../../../src/ui/tokens';

/** Registrar un anticipo o el cobro del saldo (HU-02). Nunca se cobra más que el saldo. */
export default function Pago() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const p = useLocalSearchParams<{ id: string; tipo?: string }>();
  const id = Number(p.id);
  const [tipo, setTipo] = useState<'anticipo' | 'saldo'>(p.tipo === 'anticipo' ? 'anticipo' : 'saldo');
  const [monto, setMonto] = useState('');
  const [medio, setMedio] = useState<MedioPago>('efectivo');
  const [error, setError] = useState<string>();
  const [guardando, setGuardando] = useState(false);
  const { datos } = useDatos(async () => {
    const [t, pagos] = await Promise.all([obtenerTurno(db, id), pagosDe(db, id)]);
    return { t, cuenta: t ? cuentaTurno(t.precio, pagos) : null };
  }, [db, id]);
  const saldo = datos?.cuenta?.saldo ?? 0;

  async function guardar() {
    const texto = monto.trim() ? monto : String(saldo);
    const e = validarMonto(texto, saldo);
    setError(e);
    if (e) return;
    setGuardando(true);
    try {
      await registrarPago(db, id, { tipo, monto: leerMonto(texto)!, medio }, sesion?.nombre ?? 'TurnoYa');
      dialogos.toast('Guardado correctamente.', { tipo: 'exito' });
      volver(router);
    } catch (err) {
      setGuardando(false);
      dialogos.avisar({ titulo: 'No se pudo guardar', mensaje: err instanceof Error ? err.message : 'Inténtalo de nuevo.', tipo: 'error' });
    }
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Registrar pago" subtitulo={datos?.t ? `${datos.t.cliente} · ${datos.t.servicio}` : undefined} onAtras={() => volver(router)} />} pie={saldo > 0 ? <BotonDegradado texto="Guardar pago" icono="checkmark-circle-outline" variante="exito" onPress={guardar} cargando={guardando} /> : undefined}>
      {!datos ? (
        <EsqueletoLista />
      ) : !datos.t || !datos.cuenta ? (
        <Aviso imagen={vacios.busqueda} titulo="Turno no encontrado" mensaje="Puede que se haya borrado." />
      ) : saldo <= 0 ? (
        <Aviso imagen={vacios.caja} titulo="Turno pagado" mensaje="Este turno no tiene saldo pendiente." accion="Volver" onAccion={() => volver(router)} />
      ) : (
        <Aparece>
          <Hoja style={{ gap: espacios.m }}>
            <TituloSeccion titulo="Cuenta del turno" icono="cash" />
            <FilaDato etiqueta="Precio" valor={formatearMonto(datos.cuenta.precio)} />
            <FilaDato etiqueta="Ya pagado" valor={formatearMonto(datos.cuenta.anticipo + datos.cuenta.cobrado)} />
            <FilaDato etiqueta="Saldo" valor={formatearMonto(saldo)} destacado separador={false} />
            <Chips<'anticipo' | 'saldo'>
              etiqueta="Tipo de pago"
              valor={tipo}
              onCambiar={setTipo}
              opciones={[
                { valor: 'anticipo', texto: 'Anticipo', icono: 'wallet' },
                { valor: 'saldo', texto: 'Cobro del saldo', icono: 'cash' },
              ]}
            />
            <Campo etiqueta="Monto (Bs)" icono="cash-outline" placeholder={String(saldo)} keyboardType="decimal-pad" value={monto} onChangeText={setMonto} error={error} ayuda="Vacío = cobra todo el saldo" />
            <Chips<MedioPago> etiqueta="Medio de pago" valor={medio} onCambiar={setMedio} opciones={MEDIOS_PAGO.map((m) => ({ valor: m.valor, texto: m.texto, icono: m.icono as never }))} />
          </Hoja>
        </Aparece>
      )}
    </Pantalla>
  );
}
