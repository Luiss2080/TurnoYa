import { useState } from 'react';
import { View } from 'react-native';

import { BotonContorno, BotonDegradado, Campo, FilaDato } from '../ui';
import { Text } from '../ui/Texto';
import { formatearMonto } from '../../lib/format';
import { diferenciaArqueo, leerMonto } from '../../lib/pagos';
import type { Cierre } from '../../db/caja';

type Props = {
  esperado: number;
  cierre: Cierre | null;
  puedeCerrar: boolean;
  onCerrar: (contado: number, nota: string) => Promise<void>;
  onReabrir: () => void;
};

/** Arqueo del efectivo: se escribe lo contado y la app dice si sobra o falta. */
export function CierreCaja({ esperado, cierre, puedeCerrar, onCerrar, onReabrir }: Props) {
  const [contado, setContado] = useState('');
  const [nota, setNota] = useState('');
  const [error, setError] = useState<string>();
  if (cierre) {
    const dif = diferenciaArqueo(cierre.esperado, cierre.contado);
    return (
      <View>
        <FilaDato etiqueta="Efectivo esperado" valor={formatearMonto(cierre.esperado)} />
        <FilaDato etiqueta="Efectivo contado" valor={formatearMonto(cierre.contado)} />
        <FilaDato etiqueta={dif === 0 ? 'Caja cuadrada' : dif > 0 ? 'Sobra' : 'Falta'} valor={formatearMonto(Math.abs(dif))} destacado separador={false} />
        <Text className="text-[12.5px] text-gris dark:text-noche-gris mt-[6px]">Cerrada por {cierre.por}{cierre.nota ? ` · ${cierre.nota}` : ''}</Text>
        {puedeCerrar ? <BotonContorno texto="Reabrir la caja" icono="lock-open-outline" onPress={onReabrir} className="mt-[12px]" /> : null}
      </View>
    );
  }
  if (!puedeCerrar) return <Text className="text-[13.5px] text-gris dark:text-noche-gris">Solo el encargado cierra la caja.</Text>;
  const n = leerMonto(contado);
  return (
    <View className="gap-[12px]">
      <FilaDato etiqueta="Efectivo esperado" valor={formatearMonto(esperado)} separador={false} />
      <Campo etiqueta="Efectivo contado (Bs)" icono="calculator-outline" placeholder={String(esperado)} keyboardType="decimal-pad" value={contado} onChangeText={setContado} error={error} ayuda={n !== null && !Number.isNaN(n) ? `Diferencia: ${formatearMonto(diferenciaArqueo(esperado, n))}` : 'Cuenta los billetes y monedas del cajón'} />
      <Campo etiqueta="Nota" icono="create-outline" placeholder="Opcional" value={nota} onChangeText={setNota} maxLength={120} />
      <BotonDegradado
        texto="Cerrar la caja"
        icono="lock-closed-outline"
        variante="exito"
        onPress={async () => {
          const v = contado.trim() ? leerMonto(contado) : esperado;
          if (v === null || Number.isNaN(v) || v < 0) return setError('Escribe un monto en Bs');
          setError(undefined);
          await onCerrar(v, nota);
        }}
      />
    </View>
  );
}
