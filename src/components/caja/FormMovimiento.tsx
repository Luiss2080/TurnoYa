import { useState } from 'react';

import { BotonDegradado, Campo, Chips } from '../ui';
import { MEDIOS_PAGO, leerMonto, type MedioPago } from '../../lib/pagos';
import { validarMovimiento, type Errores, type FormMovimiento as Form } from '../../lib/validacion';

type Props = { onGuardar: (m: { tipo: 'ingreso' | 'egreso'; concepto: string; monto: number; medio: MedioPago }) => Promise<void> };

/** Ingreso o egreso manual de la caja (venta de productos, compra de insumos). */
export function FormMovimiento({ onGuardar }: Props) {
  const [f, setF] = useState<Form>({ tipo: 'egreso', concepto: '', monto: '', medio: 'efectivo' });
  const [e, setE] = useState<Errores<Form>>({});
  const [guardando, setGuardando] = useState(false);
  const cambiar = (k: keyof Form) => (v: string) => setF((x) => ({ ...x, [k]: v }));

  async function guardar() {
    const errores = validarMovimiento(f);
    setE(errores);
    if (Object.values(errores).some(Boolean)) return;
    setGuardando(true);
    await onGuardar({ tipo: f.tipo as 'ingreso' | 'egreso', concepto: f.concepto, monto: leerMonto(f.monto)!, medio: f.medio as MedioPago });
    setF({ tipo: f.tipo, concepto: '', monto: '', medio: f.medio });
    setGuardando(false);
  }

  return (
    <>
      <Chips<'ingreso' | 'egreso'> etiqueta="Tipo" valor={f.tipo as 'ingreso' | 'egreso'} onCambiar={cambiar('tipo')} opciones={[{ valor: 'ingreso', texto: 'Entra', icono: 'arrow-down-circle' }, { valor: 'egreso', texto: 'Sale', icono: 'arrow-up-circle' }]} />
      <Campo etiqueta="Concepto" icono="pricetag-outline" placeholder="Compra de insumos, venta de cera…" value={f.concepto} onChangeText={cambiar('concepto')} error={e.concepto} maxLength={60} />
      <Campo etiqueta="Monto (Bs)" icono="cash-outline" placeholder="0" keyboardType="decimal-pad" value={f.monto} onChangeText={cambiar('monto')} error={e.monto} />
      <Chips<MedioPago> etiqueta="Medio" valor={f.medio as MedioPago} onCambiar={cambiar('medio')} opciones={MEDIOS_PAGO.map((m) => ({ valor: m.valor, texto: m.texto, icono: m.icono as never }))} />
      <BotonDegradado texto="Agregar movimiento" icono="add-circle-outline" onPress={guardar} cargando={guardando} />
    </>
  );
}
