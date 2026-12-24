import { View } from 'react-native';

import { colores, espacios } from '../../ui/tokens';
import { Esqueleto, EsqueletoLista } from './Esqueleto';
import { Hoja } from './Hoja';
import { Text } from './Texto';

/** Esqueleto de carga con brillo (tarjeta de resumen y una lista); el texto queda para lectores de pantalla. */
export function Cargando({ texto = 'Cargando…' }: { texto?: string }) {
  return (
    <View style={{ gap: espacios.l }} accessible accessibilityLabel={texto} accessibilityRole="progressbar">
      <Hoja relleno={espacios.xl} style={{ gap: espacios.m }}>
        <Esqueleto ancho="45%" alto={18} />
        <Esqueleto ancho="30%" alto={40} radio={12} />
        <View style={{ flexDirection: 'row', gap: espacios.s }}>
          <Esqueleto ancho="31%" alto={38} radio={999} />
          <Esqueleto ancho="31%" alto={38} radio={999} />
          <Esqueleto ancho="31%" alto={38} radio={999} />
        </View>
      </Hoja>
      <EsqueletoLista filas={3} />
      <Text style={{ position: 'absolute', opacity: 0, color: colores.gris }}>{texto}</Text>
    </View>
  );
}
