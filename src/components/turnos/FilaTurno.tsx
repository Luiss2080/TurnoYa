import { View } from 'react-native';

import { Pulsa } from '../ui';
import { Text } from '../ui/Texto';
import { partes, textoDuracion } from '../../lib/agenda';
import { fechaCorta } from '../../lib/fechas';
import { formatearMontoCorto } from '../../lib/format';
import { ChipEstado } from './ChipEstado';

type TurnoFila = {
  inicio: string;
  fin: string;
  estado: string;
  cliente: string;
  servicio: string;
  profesional: string;
  color: string;
  minutos: number;
  precio: number;
  pagado: number;
  recordado?: string | null;
};

type Props = {
  t: TurnoFila;
  onPress: () => void;
  /** Muestra la fecha además de la hora (listas de varios días). */
  conFecha?: boolean;
  /** Oculta el nombre del cliente (vista del cliente). */
  sinCliente?: boolean;
};

/** Fila de turno: bloque de hora con el color del profesional, cliente, servicio, estado y saldo. */
export function FilaTurno({ t, onPress, conFecha, sinCliente }: Props) {
  const { fecha, hora } = partes(t.inicio);
  const saldo = Math.max(0, t.precio - t.pagado);
  const cancelado = t.estado === 'cancelado';
  const titulo = sinCliente ? t.servicio : t.cliente;
  const detalle = sinCliente ? `${t.profesional} · ${textoDuracion(t.minutos)}` : `${t.servicio} · ${t.profesional}`;
  return (
    <Pulsa onPress={onPress} accessibilityLabel={`${conFecha ? fechaCorta(fecha) + ' ' : ''}${hora}, ${titulo}, ${detalle}`} className="py-[10px]">
      <View className="flex-row items-center gap-[12px]">
        <View className="w-[62px] items-center rounded-campo py-[8px]" style={{ backgroundColor: `${t.color}22`, borderLeftWidth: 4, borderLeftColor: t.color }}>
          {conFecha ? <Text className="text-[11px] font-bold text-gris dark:text-noche-gris">{fecha.slice(8)}/{fecha.slice(5, 7)}</Text> : null}
          <Text className={`text-[16px] font-black text-tinta dark:text-noche-tinta ${cancelado ? 'line-through opacity-60' : ''}`}>{hora}</Text>
          <Text className="text-[11px] text-gris dark:text-noche-gris">{partes(t.fin).hora}</Text>
        </View>
        <View className="flex-1 gap-[3px]">
          <Text className="text-[15.5px] font-extrabold text-tinta dark:text-noche-tinta" numberOfLines={1}>
            {titulo}
          </Text>
          <Text className="text-[13px] text-gris dark:text-noche-gris" numberOfLines={1}>
            {detalle}
          </Text>
          <View className="flex-row items-center gap-[6px] flex-wrap">
            <ChipEstado estado={t.estado} />
            {!cancelado && t.pagado > 0 ? <Text className="text-[12px] font-bold text-exito-oscuro dark:text-noche-exito-texto">Pagó {formatearMontoCorto(t.pagado)}</Text> : null}
            {!cancelado && saldo > 0 ? <Text className="text-[12px] font-bold text-gris dark:text-noche-gris">Saldo {formatearMontoCorto(saldo)}</Text> : null}
          </View>
        </View>
      </View>
    </Pulsa>
  );
}
