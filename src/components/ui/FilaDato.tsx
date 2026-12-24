import { StyleSheet, View } from 'react-native';

import { colores, espacios } from '../../ui/tokens';
import { Text } from './Texto';
import { useTema } from '../../ui/tema';

type Props = { etiqueta: string; valor: string; destacado?: boolean; separador?: boolean };

/** Fila «etiqueta · valor» para detalles y recibos. */
export function FilaDato({ etiqueta, valor, destacado, separador = true }: Props) {
  const { c } = useTema();
  return (
    <View style={[estilos.fila, separador && estilos.separador, separador && { borderBottomColor: c.linea }]} accessible accessibilityLabel={`${etiqueta}: ${valor}`}>
      <Text className="text-[14px] text-gris dark:text-noche-gris mr-[12px]">{etiqueta}</Text>
      <Text className={`shrink text-tinta dark:text-noche-tinta text-right ${destacado ? 'text-[16px] font-extrabold' : 'text-[14.5px] font-bold'}`} selectable>
        {valor}
      </Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: espacios.m },
  separador: { borderBottomWidth: 1, borderBottomColor: colores.linea },
});
