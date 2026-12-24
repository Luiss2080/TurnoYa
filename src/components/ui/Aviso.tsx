import { Ionicons } from '@expo/vector-icons';
import { Image, StyleSheet, View, type ImageSourcePropType } from 'react-native';

import { espacios } from '../../ui/tokens';
import { BotonDegradado } from './BotonDegradado';
import { Hoja } from './Hoja';
import { IconoMarca } from './IconoMarca';
import { Text } from './Texto';

type Props = {
  icono?: keyof typeof Ionicons.glyphMap;
  titulo?: string;
  mensaje: string;
  /** Texto del botón; si falta, no se muestra. */
  accion?: string;
  onAccion?: () => void;
  iconoAccion?: keyof typeof Ionicons.glyphMap;
  /** Ilustración del estado vacío; reemplaza al ícono. */
  imagen?: ImageSourcePropType;
  /** Sin hoja propia (cuando ya va dentro de una). */
  plano?: boolean;
};

/** Estado vacío o de error: ilustración, título, mensaje y una acción opcional. */
export function Aviso({ icono = 'information-circle-outline', titulo, mensaje, accion, onAccion, iconoAccion, imagen, plano }: Props) {
  const contenido = (
    <>
      <View className="items-center" accessible accessibilityLabel={titulo ? `${titulo}. ${mensaje}` : mensaje}>
        {imagen ? (
          <Image source={imagen} style={estilos.imagen} resizeMode="contain" accessibilityIgnoresInvertColors />
        ) : (
          <IconoMarca icono={icono} tamano={64} />
        )}
        {titulo ? <Text className="mt-[12px] text-[18px] font-extrabold text-tinta dark:text-noche-tinta text-center">{titulo}</Text> : null}
        <Text className="mt-[4px] text-[14.5px] text-gris dark:text-noche-gris text-center leading-[20px]">{mensaje}</Text>
      </View>
      {accion && onAccion ? <BotonDegradado texto={accion} icono={iconoAccion} onPress={onAccion} className="mt-[20px] self-stretch" /> : null}
    </>
  );
  if (plano) return <View className="py-[16px]">{contenido}</View>;
  return <Hoja style={estilos.hoja} relleno={espacios.xxl}>{contenido}</Hoja>;
}

const estilos = StyleSheet.create({
  hoja: { alignItems: 'stretch' },
  imagen: { width: 160, height: 160 },
});
