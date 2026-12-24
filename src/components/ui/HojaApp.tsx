import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Image, Modal, Platform, Pressable, ScrollView, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colores, espacios } from '../../ui/tokens';
import { IconoMarca, type VarianteIcono } from './IconoMarca';
import { useReducirMovimiento } from './movimiento';
import { Pulsa } from './Pulsa';
import { Text } from './Texto';
import { useTema } from '../../ui/tema';

export type OpcionHojaDatos = {
  icono: keyof typeof Ionicons.glyphMap;
  texto: string;
  detalle?: string;
  onPress?: () => void;
  /** Acción destructiva (se pinta en rojo). */
  peligro?: boolean;
  /** Imagen de catálogo en lugar del ícono (por ejemplo, la categoría del servicio). */
  imagen?: ImageSourcePropType;
  variante?: VarianteIcono;
  /** Elemento a la derecha en lugar de la flecha (por ejemplo, un chip o un monto). */
  derecha?: ReactNode;
  /** Marcada (para listas de selección). */
  marcada?: boolean;
};

/** Fila de opción con ícono de marca, texto, detalle y flecha. */
export function OpcionHoja({ icono, texto, detalle, onPress, peligro, imagen, variante, derecha, marcada }: OpcionHojaDatos) {
  const { c } = useTema();
  const cuerpo = (
    <>
      {peligro ? (
        <View className="w-[44px] h-[44px] rounded-icono bg-peligro-claro dark:bg-noche-peligro-claro items-center justify-center">
          <Ionicons name={icono} size={22} color={colores.peligro} />
        </View>
      ) : imagen ? (
        <View className="w-[52px] h-[52px] rounded-icono bg-rosa-suave dark:bg-noche-suave items-center justify-center">
          <Image source={imagen} style={estilos.imagen} resizeMode="contain" accessibilityIgnoresInvertColors />
        </View>
      ) : (
        <IconoMarca icono={icono} tamano={44} variante={variante} />
      )}
      <View className="flex-1 ml-[12px] mr-[8px]">
        <Text className="text-[15.5px] font-extrabold text-tinta dark:text-noche-tinta" style={peligro ? { color: colores.peligro } : undefined} numberOfLines={1}>
          {texto}
        </Text>
        {detalle ? (
          <Text className="text-[13px] text-gris dark:text-noche-gris mt-[2px]" numberOfLines={2}>
            {detalle}
          </Text>
        ) : null}
      </View>
      {derecha ?? (marcada !== undefined ? (
        <Ionicons name={marcada ? 'checkmark-circle' : 'ellipse-outline'} size={24} color={marcada ? colores.acento : colores.linea} />
      ) : onPress ? (
        <Ionicons name="chevron-forward" size={20} color={c.gris} />
      ) : null)}
    </>
  );
  if (!onPress) return <View className="flex-row items-center min-h-[60px] py-[8px]">{cuerpo}</View>;
  return (
    <Pulsa
      onPress={onPress}
      accessibilityLabel={detalle ? `${texto}. ${detalle}` : texto}
      accessibilityState={marcada !== undefined ? { selected: marcada } : undefined}
      className="flex-row items-center min-h-[60px] py-[8px]"
    >
      {cuerpo}
    </Pulsa>
  );
}

/** Separador fino entre opciones dentro de una hoja. */
export function Separador() {
  return <View className="h-[1px] bg-linea dark:bg-noche-linea ml-[56px]" />;
}

type PropsBase = {
  visible: boolean;
  titulo: string;
  onCerrar: () => void;
  children: ReactNode;
  /** Texto del botón de abajo; por defecto «Cancelar». Pasa null para ocultarlo. */
  textoCerrar?: string | null;
};

/** Hoja inferior que sube con resorte y baja al cerrarse; en tableta queda centrada con ancho máximo. */
export function HojaBase({ visible, titulo, onCerrar, children, textoCerrar = 'Cancelar' }: PropsBase) {
  const { bottom } = useSafeAreaInsets();
  const reducir = useReducirMovimiento();
  const [montada, setMontada] = useState(visible);
  const [y] = useState(() => new Animated.Value(1));
  const nativo = Platform.OS !== 'web';
  // Se monta al abrirse; con «reducir movimiento» se desmonta en el acto al cerrarse (sin animación de salida).
  if (visible && !montada) setMontada(true);
  if (!visible && montada && reducir) setMontada(false);

  useEffect(() => {
    if (visible) {
      if (reducir) y.setValue(0);
      else Animated.spring(y, { toValue: 0, useNativeDriver: nativo, damping: 18, stiffness: 180, mass: 0.9 }).start();
    } else if (montada) {
      if (reducir) y.setValue(1);
      else Animated.timing(y, { toValue: 1, duration: 200, useNativeDriver: nativo }).start(() => setMontada(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, reducir]);

  if (!montada) return null;
  return (
    <Modal visible transparent animationType="none" onRequestClose={onCerrar}>
      <View className="flex-1 justify-end">
        <Animated.View className="absolute top-0 left-0 right-0 bottom-0 bg-[rgba(15,23,42,0.45)]" style={{ opacity: y.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onCerrar} accessibilityLabel="Cerrar" accessibilityRole="button" />
        </Animated.View>
        <Animated.View
          accessibilityViewIsModal
          className="w-full max-w-[560px] self-center max-h-[92%] bg-white dark:bg-noche-superficie rounded-tl-[24px] rounded-tr-[24px] px-[20px] pt-[12px]" style={{ paddingBottom: bottom + espacios.l, transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [0, 600] }) }] }}
        >
          <View className="self-center w-[44px] h-[5px] rounded-[3px] bg-linea dark:bg-noche-linea" />
          <Text accessibilityRole="header" className="text-[18px] font-extrabold text-tinta dark:text-noche-tinta my-[16px]">
            {titulo}
          </Text>
          {children}
          {textoCerrar ? (
            <Pressable accessibilityRole="button" onPress={onCerrar} className="mt-[12px] items-center py-[14px]">
              <Text className="text-[15px] font-extrabold text-secundario">{textoCerrar}</Text>
            </Pressable>
          ) : null}
        </Animated.View>
      </View>
    </Modal>
  );
}

type Props = {
  visible: boolean;
  titulo: string;
  opciones: OpcionHojaDatos[];
  onCerrar: () => void;
};

/** Hoja inferior con opciones. Tocar fuera o «Cancelar» la cierra. */
export function HojaApp({ visible, titulo, opciones, onCerrar }: Props) {
  return (
    <HojaBase visible={visible} titulo={titulo} onCerrar={onCerrar}>
      <ScrollView style={{ maxHeight: 460 }}>
        {opciones.map((o, i) => (
          <OpcionHoja
            key={o.texto + i}
            {...o}
            onPress={() => {
              onCerrar();
              o.onPress?.();
            }}
          />
        ))}
      </ScrollView>
    </HojaBase>
  );
}

const estilos = StyleSheet.create({
  imagen: { width: 46, height: 46 },
});
