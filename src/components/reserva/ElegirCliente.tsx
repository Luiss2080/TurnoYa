import { useState } from 'react';
import { View } from 'react-native';

import { BotonContorno, Buscador, Campo, OpcionHoja, Separador } from '../ui';
import { Text } from '../ui/Texto';
import { coincide } from '../../lib/texto';
import type { Cliente } from '../../db/tipos';

export type ClienteElegido = { id: number } | { nuevo: { nombre: string; telefono: string } } | null;

type Props = {
  clientes: Cliente[];
  valor: ClienteElegido;
  onCambiar: (c: ClienteElegido) => void;
  errores?: { nombre?: string; telefono?: string; cliente?: string };
};

/** Buscar un cliente existente o cargar uno nuevo en el momento (nombre y teléfono para WhatsApp). */
export function ElegirCliente({ clientes, valor, onCambiar, errores }: Props) {
  const [busqueda, setBusqueda] = useState('');
  const nuevo = valor && 'nuevo' in valor ? valor.nuevo : null;
  const elegido = valor && 'id' in valor ? clientes.find((c) => c.id === valor.id) : null;
  const lista = clientes.filter((c) => coincide(busqueda, c.nombre, c.telefono)).slice(0, 6);

  if (nuevo) {
    return (
      <View className="gap-[12px]">
        <Campo etiqueta="Nombre del cliente" icono="person-outline" placeholder="Nombre y apellido" value={nuevo.nombre} onChangeText={(t) => onCambiar({ nuevo: { ...nuevo, nombre: t } })} error={errores?.nombre} />
        <Campo etiqueta="Teléfono (WhatsApp)" icono="call-outline" placeholder="70012345" keyboardType="phone-pad" value={nuevo.telefono} onChangeText={(t) => onCambiar({ nuevo: { ...nuevo, telefono: t } })} error={errores?.telefono} ayuda="Opcional: sirve para recordarle el turno" />
        <BotonContorno texto="Elegir un cliente que ya existe" icono="search" onPress={() => onCambiar(null)} />
      </View>
    );
  }
  return (
    <View className="gap-[10px]">
      {elegido ? (
        <OpcionHoja icono="person" texto={elegido.nombre} detalle={elegido.telefono ?? 'Sin teléfono'} marcada onPress={() => onCambiar(null)} />
      ) : (
        <>
          <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar por nombre o teléfono" />
          {lista.map((c, i) => (
            <View key={c.id}>
              {i > 0 ? <Separador /> : null}
              <OpcionHoja icono="person-outline" texto={c.nombre} detalle={c.telefono ?? 'Sin teléfono'} onPress={() => onCambiar({ id: c.id })} />
            </View>
          ))}
          {lista.length === 0 ? <Text className="text-[13px] text-gris dark:text-noche-gris">No hay clientes con ese nombre.</Text> : null}
        </>
      )}
      {errores?.cliente ? <Text className="text-[13px] font-bold text-peligro dark:text-noche-peligro">{errores.cliente}</Text> : null}
      <BotonContorno texto="Cliente nuevo" icono="person-add-outline" onPress={() => onCambiar({ nuevo: { nombre: busqueda, telefono: '' } })} />
    </View>
  );
}
