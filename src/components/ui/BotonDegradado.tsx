import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colores, degradados, radios } from '../../ui/tokens';
import { FondoDegradado } from './FondoDegradado';
import { Pulsa } from './Pulsa';
import { Text } from './Texto';
import { useTema } from '../../ui/tema';

type Props = {
  texto: string;
  onPress: () => void;
  icono?: keyof typeof Ionicons.glyphMap;
  cargando?: boolean;
  deshabilitado?: boolean;
  style?: StyleProp<ViewStyle>;
  /** «acento» (coral) para la acción destacada, «exito» (verde) para confirmar; «peligro» (rojo) para acciones destructivas. */
  variante?: 'marca' | 'acento' | 'exito' | 'peligro';
  /** Clases de Tailwind extra (por ejemplo márgenes). */
  className?: string;
};

/** Botón principal en píldora con el degradado de marca. */
export function BotonDegradado({ texto, onPress, icono, cargando, deshabilitado, style, variante = 'marca', className }: Props) {
  const inactivo = deshabilitado || cargando;
  const fondo = variante === 'acento' ? degradados.acento : variante === 'exito' ? degradados.exito : variante === 'peligro' ? degradados.peligro : degradados.boton;
  return (
    <Pulsa
      onPress={onPress}
      disabled={inactivo}
      accessibilityLabel={texto}
      accessibilityState={{ disabled: !!inactivo, busy: !!cargando }}
      className={`h-[54px] rounded-pildora overflow-hidden justify-center ${inactivo ? 'opacity-[0.55]' : ''} ${className ?? ''}`} style={style}
    >
      <FondoDegradado colores={fondo} radio={radios.pildora} horizontal />
      <View className="flex-row items-center justify-center px-[16px]">
        {cargando ? (
          <ActivityIndicator color={colores.blanco} />
        ) : (
          <>
            {icono ? <Ionicons name={icono} size={21} color={colores.blanco} style={estilos.icono} /> : null}
            <Text className="text-white text-[16px] font-extrabold">{texto}</Text>
          </>
        )}
      </View>
    </Pulsa>
  );
}

type PropsContorno = {
  texto: string;
  onPress: () => void;
  icono?: keyof typeof Ionicons.glyphMap;
  deshabilitado?: boolean;
  style?: StyleProp<ViewStyle>;
  /** «peligro» pinta el borde y el texto en rojo. */
  peligro?: boolean;
  className?: string;
};

/** Botón secundario en píldora con borde. */
export function BotonContorno({ texto, onPress, icono, deshabilitado, style, peligro, className }: PropsContorno) {
  const { c, oscuro } = useTema();
  const color = peligro ? (oscuro ? c.peligro : colores.peligro) : oscuro ? c.marca : colores.secundario;
  return (
    <Pulsa
      onPress={onPress}
      disabled={deshabilitado}
      accessibilityLabel={texto}
      accessibilityState={{ disabled: !!deshabilitado }}
      className={`h-[54px] rounded-pildora border-[1.5px] justify-center ${deshabilitado ? 'opacity-[0.55]' : ''} ${className ?? ''}`} style={[{ borderColor: peligro ? (oscuro ? '#6B2A30' : '#FECACA') : c.borde, backgroundColor: peligro ? (oscuro ? '#3B1A1E' : '#FEF2F2') : c.superficie }, style]}
    >
      <View className="flex-row items-center justify-center px-[16px]">
        {icono ? <Ionicons name={icono} size={20} color={color} style={estilos.icono} /> : null}
        <Text className="text-white text-[16px] font-extrabold" style={{ color }}>{texto}</Text>
      </View>
    </Pulsa>
  );
}

const estilos = StyleSheet.create({
  icono: { marginRight: 8 },
});
