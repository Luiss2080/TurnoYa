import { useState } from 'react';
import { Image, View, type ImageProps, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';

type Props = Omit<ImageProps, 'source' | 'style'> & {
  source: ImageSourcePropType;
  /** Ancho ÷ alto de la imagen (por ejemplo 1536 / 977). */
  proporcion: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * Imagen que ocupa todo el ancho de su contenedor con la proporción indicada.
 * Mide el ancho con onLayout: en Android `width: '100%'` + `aspectRatio` dentro de un
 * ScrollView se ignora y la imagen sale a su tamaño original.
 */
export function ImagenAncha({ source, proporcion, style, resizeMode = 'cover', ...resto }: Props) {
  const [ancho, setAncho] = useState(0);
  return (
    <View style={[{ width: '100%' }, style]} onLayout={(e) => setAncho(Math.round(e.nativeEvent.layout.width))}>
      {ancho > 0 ? (
        <Image source={source} resizeMode={resizeMode} style={{ width: ancho, height: Math.round(ancho / proporcion) }} {...resto} />
      ) : (
        <View style={{ aspectRatio: proporcion }} />
      )}
    </View>
  );
}
