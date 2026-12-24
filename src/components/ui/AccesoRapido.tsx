import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { sombra } from '../../ui/tokens';
import { IconoMarca, type VarianteIcono } from './IconoMarca';
import { Pulsa } from './Pulsa';
import { Text } from './Texto';

type Props = {
  icono: keyof typeof Ionicons.glyphMap;
  titulo: string;
  subtitulo?: string;
  onPress: () => void;
  variante?: VarianteIcono;
};

/** Tarjeta con ícono de marca, título y subtítulo, con curva de acento en la esquina (CrucePass). */
export function AccesoRapido({ icono, titulo, subtitulo, onPress, variante = 'marca' }: Props) {
  return (
    <Pulsa onPress={onPress} accessibilityLabel={subtitulo ? `${titulo} ${subtitulo}` : titulo} className="flex-1 min-h-[132px] pb-[16px] bg-white dark:bg-noche-superficie rounded-tarjeta items-center justify-center py-[12px] px-[4px]" style={estilos.tarjeta}>
      <View className="absolute top-0 left-0 right-0 bottom-0 rounded-tarjeta overflow-hidden" pointerEvents="none">
        <View className="absolute -right-[46px] -bottom-[62px] w-[110px] h-[80px] rounded-tl-[80px] bg-acento opacity-[0.9]" style={estilos.curva} />
      </View>
      <IconoMarca icono={icono} tamano={52} variante={variante} />
      <Text className="mt-[8px] text-[15px] font-extrabold text-tinta dark:text-noche-tinta text-center" numberOfLines={1}>
        {titulo}
      </Text>
      {subtitulo ? (
        <Text className="text-[12.5px] text-gris dark:text-noche-gris text-center mt-[1px]" numberOfLines={1}>
          {subtitulo}
        </Text>
      ) : null}
    </Pulsa>
  );
}

const estilos = StyleSheet.create({
  tarjeta: { ...sombra },
  curva: { transform: [{ rotate: '-24deg' }] },
});
