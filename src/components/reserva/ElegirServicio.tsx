import { View } from 'react-native';

import { OpcionHoja, Separador } from '../ui';
import { textoDuracion } from '../../lib/agenda';
import { textoCategoria } from '../../lib/catalogo';
import { formatearMontoCorto } from '../../lib/format';
import { imagenCategoria } from '../../ui/imagenes';
import type { Servicio } from '../../db/tipos';

type Props = { servicios: Servicio[]; valor: number | null; onCambiar: (s: Servicio) => void };

/** Lista de servicios con su ilustración, duración y precio; el elegido queda marcado. */
export function ElegirServicio({ servicios, valor, onCambiar }: Props) {
  return (
    <View>
      {servicios.map((s, i) => (
        <View key={s.id}>
          {i > 0 ? <Separador /> : null}
          <OpcionHoja
            imagen={imagenCategoria(s.categoria)}
            icono="cut"
            texto={s.nombre}
            detalle={`${textoCategoria(s.categoria)} · ${textoDuracion(s.minutos)} · ${formatearMontoCorto(s.precio)}`}
            marcada={s.id === valor}
            onPress={() => onCambiar(s)}
          />
        </View>
      ))}
    </View>
  );
}
