import { useState } from 'react';
import { Image, StyleSheet, View, type ImageProps, type ImageSourcePropType } from 'react-native';

type Props = Omit<ImageProps, 'source' | 'style'> & {
  source: ImageSourcePropType;
  /** Alinear la imagen a la derecha cuando es más ancha que el contenedor. */
  alinear?: 'centro' | 'derecha';
  /** Proporción ancho ÷ alto de la imagen (necesaria para alinear a la derecha). */
  proporcion?: number;
};

/**
 * Imagen que cubre todo su contenedor.
 *
 * Mide el contenedor con onLayout y le da a la imagen medidas en números: en Android,
 * una imagen grande con `absoluteFill` se dibuja a su tamaño original y solo se ve una esquina.
 */
export function ImagenFondo({ source, resizeMode = 'cover', alinear = 'centro', proporcion, ...resto }: Props) {
  const [medida, setMedida] = useState({ ancho: 0, alto: 0 });
  const derecha = alinear === 'derecha' && proporcion;
  const anchoImagen = derecha ? Math.max(medida.ancho, Math.round(medida.alto * proporcion)) : medida.ancho;
  return (
    <View
      style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}
      pointerEvents="none"
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        setMedida({ ancho: Math.round(width), alto: Math.round(height) });
      }}
    >
      {medida.ancho > 0 ? (
        <Image
          source={source}
          resizeMode={resizeMode}
          style={{ position: 'absolute', top: 0, right: 0, width: anchoImagen, height: medida.alto }}
          {...resto}
        />
      ) : null}
    </View>
  );
}
