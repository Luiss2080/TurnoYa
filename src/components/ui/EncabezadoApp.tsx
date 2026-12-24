import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { cabeceras } from '../../ui/imagenes';
import { colores, degradados, espacios } from '../../ui/tokens';
import { ImagenFondo } from './ImagenFondo';
import { Text } from './Texto';

type BotonRedondoProps = {
  icono: keyof typeof Ionicons.glyphMap;
  etiqueta: string;
  onPress: () => void;
  /** Número para el globito rojo. */
  contador?: number;
};

/** Botón circular translúcido para la cabecera. */
export function BotonRedondo({ icono, etiqueta, onPress, contador }: BotonRedondoProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={contador ? `${etiqueta}, ${contador}` : etiqueta}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [estilos.redondo, pressed && { opacity: 0.75 }]}
    >
      <Ionicons name={icono} size={22} color={colores.blanco} />
      {contador ? (
        <View className="absolute -top-[2px] -right-[2px] min-w-[18px] h-[18px] rounded-[9px] px-[4px] bg-peligro items-center justify-center border-[2px] border-white">
          <Text className="text-white text-[10px] font-extrabold">{contador > 9 ? '9+' : contador}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

type Props = {
  titulo: string;
  subtitulo?: string;
  /** Imagen de la derecha; por defecto la cabecera de Inicio. */
  imagen?: ImageSourcePropType;
  /** Proporción de la imagen (ancho ÷ alto). */
  proporcion?: number;
  /** Elemento a la izquierda del título, por ejemplo el avatar. */
  izquierda?: ReactNode;
  /** Botones redondos a la derecha. */
  acciones?: ReactNode;
  onAtras?: () => void;
  /** Contenido extra debajo del título. */
  children?: ReactNode;
  /** Espacio que deja abajo para que la hoja se monte encima. */
  solape?: number;
  /** Texto pequeño sobre el título (por ejemplo, el saludo). */
  antetitulo?: string;
};

/** Cabecera de marca: ilustración a la derecha, degradado azul a la izquierda, título y botones. */
export function EncabezadoApp({
  titulo,
  subtitulo,
  imagen = cabeceras.inicio,
  proporcion = cabeceras.proporcionInicio,
  izquierda,
  acciones,
  onAtras,
  children,
  solape = 32,
  antetitulo,
}: Props) {
  const { top } = useSafeAreaInsets();
  return (
    <View className="px-[20px] bg-profundo rounded-bl-[28px] rounded-br-[28px] overflow-hidden" style={{ paddingTop: top + espacios.m, paddingBottom: solape + espacios.xl }}>
      <ImagenFondo source={imagen} alinear="derecha" proporcion={proporcion} accessibilityIgnoresInvertColors />
      <LinearGradient
        colors={degradados.cabecera as unknown as [string, string, string]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0.35 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <View className="flex-row items-center min-h-[48px]">
        {onAtras ? <BotonRedondo icono="chevron-back" etiqueta="Volver" onPress={onAtras} /> : null}
        {izquierda}
        <View className="flex-1 mx-[12px]">
          {antetitulo ? (
            <Text className="text-[rgba(255,255,255,0.85)] text-[13.5px]" numberOfLines={1}>
              {antetitulo}
            </Text>
          ) : null}
          <Text accessibilityRole="header" className="text-white text-[22px] font-extrabold" numberOfLines={1}>
            {titulo}
          </Text>
          {subtitulo ? (
            <Text className="text-[rgba(255,255,255,0.88)] text-[13.5px] mt-[2px]" numberOfLines={1}>
              {subtitulo}
            </Text>
          ) : null}
        </View>
        <View className="flex-row gap-[8px]">{acciones}</View>
      </View>
      {children}
    </View>
  );
}

const estilos = StyleSheet.create({
  redondo: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(15,23,42,0.35)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
