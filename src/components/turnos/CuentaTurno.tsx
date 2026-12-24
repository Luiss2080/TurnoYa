import { View } from 'react-native';

import { FilaDato, Hoja, TituloSeccion } from '../ui';
import { Text } from '../ui/Texto';
import { fechaCorta } from '../../lib/fechas';
import { formatearMonto } from '../../lib/format';
import { cuentaTurno, textoMedio, textoTipoPago } from '../../lib/pagos';
import { espacios } from '../../ui/tokens';
import type { PagoFila } from '../../db/tipos';

/** Sección de pago del turno (HU-02): precio, anticipo, cobrado, devuelto y saldo, con la lista de pagos. */
export function CuentaTurno({ precio, pagos, cancelado, destino }: { precio: number; pagos: PagoFila[]; cancelado: boolean; destino: string | null }) {
  const c = cuentaTurno(precio, pagos);
  return (
    <Hoja style={{ gap: espacios.s }}>
      <TituloSeccion titulo="Pago" subtitulo="Los totales salen de los pagos registrados" icono="cash" />
      <FilaDato etiqueta="Precio del turno" valor={formatearMonto(c.precio)} />
      <FilaDato etiqueta="Anticipo" valor={formatearMonto(c.anticipo)} />
      {c.cobrado ? <FilaDato etiqueta="Cobrado al atender" valor={formatearMonto(c.cobrado)} /> : null}
      {c.devuelto ? <FilaDato etiqueta="Devuelto" valor={`− ${formatearMonto(c.devuelto)}`} /> : null}
      {cancelado ? (
        <FilaDato etiqueta="Anticipo" valor={c.anticipo ? (destino === 'devuelto' ? 'Se devolvió' : 'Se retuvo') : 'No había'} destacado separador={false} />
      ) : (
        <FilaDato etiqueta="Saldo pendiente" valor={formatearMonto(c.saldo)} destacado separador={false} />
      )}
      {pagos.length ? (
        <View className="mt-[6px] gap-[4px]">
          {pagos.map((p) => (
            <Text key={p.id} className="text-[12.5px] text-gris dark:text-noche-gris">
              {fechaCorta(p.fecha.slice(0, 10))} · {textoTipoPago(p.tipo)} · {textoMedio(p.medio)} · {formatearMonto(p.monto)}
            </Text>
          ))}
        </View>
      ) : null}
    </Hoja>
  );
}
