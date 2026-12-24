import { Ionicons } from '@expo/vector-icons';
import { useState, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, View, type TextInputProps } from 'react-native';

import { colores, radios } from '../../ui/tokens';
import { Text, TextInput } from './Texto';
import { useTema } from '../../ui/tema';

type Props = TextInputProps & {
  etiqueta: string;
  icono: keyof typeof Ionicons.glyphMap;
  error?: string | false;
  /** Muestra el ojo para ver u ocultar el texto (contraseñas). */
  secreto?: boolean;
  /** Ayuda gris debajo del campo cuando no hay error. */
  ayuda?: string;
  /** Elemento a la derecha dentro de la píldora (por ejemplo un botón «Hoy»). */
  derecha?: ReactNode;
};

/** Campo en píldora con ícono en círculo, etiqueta y mensaje de error junto al campo. */
export function Campo({ etiqueta, icono, error, secreto, ayuda, derecha, style, ...resto }: Props) {
  const { c, oscuro } = useTema();
  const [visible, setVisible] = useState(false);
  const [enfocado, setEnfocado] = useState(false);
  const borde = error ? colores.peligro : enfocado ? colores.secundario : c.linea;

  return (
    <View className="gap-[6px]">
      <Text className="text-[13px] font-bold text-tinta dark:text-noche-tinta ml-[4px]">{etiqueta}</Text>
      <View style={[estilos.caja, resto.multiline && estilos.cajaVarias, { borderColor: borde, backgroundColor: c.fondo }]}>
        <View className="w-[40px] h-[40px] rounded-[20px] bg-rosa-claro dark:bg-noche-rosa items-center justify-center" style={error ? { backgroundColor: oscuro ? '#3B1A1E' : '#FEE2E2' } : null}>
          <Ionicons name={icono} size={18} color={error ? colores.peligro : colores.secundario} />
        </View>
        <TextInput
          accessibilityLabel={etiqueta}
          placeholderTextColor={c.gris}
          secureTextEntry={secreto && !visible}
          autoCapitalize={secreto ? 'none' : resto.autoCapitalize}
          {...resto}
          onFocus={(e) => {
            setEnfocado(true);
            resto.onFocus?.(e);
          }}
          onBlur={(e) => {
            setEnfocado(false);
            resto.onBlur?.(e);
          }}
          style={[estilos.entrada, { color: c.tinta }, resto.multiline && estilos.entradaVarias, style]}
        />
        {secreto ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            onPress={() => setVisible((v) => !v)}
            hitSlop={10}
            className="p-[4px]"
          >
            <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={20} color={c.gris} />
          </Pressable>
        ) : null}
        {derecha}
      </View>
      {error ? (
        <View className="flex-row items-center gap-[4px] ml-[12px]">
          <Ionicons name="alert-circle" size={14} color={colores.peligro} />
          <Text className="text-peligro dark:text-noche-peligro text-[12.5px] font-semibold" accessibilityLiveRegion="polite">
            {error}
          </Text>
        </View>
      ) : ayuda ? (
        <Text className="text-gris dark:text-noche-gris text-[12px] ml-[12px]">{ayuda}</Text>
      ) : null}
    </View>
  );
}

/** En el navegador de pruebas, sin el contorno negro del foco (el borde de la caja ya lo marca). */
const web = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : {};

const estilos = StyleSheet.create({
  caja: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colores.fondo,
    borderRadius: radios.pildora,
    borderWidth: 1.5,
    paddingLeft: 6,
    paddingRight: 14,
    height: 54,
  },
  cajaVarias: { height: undefined, minHeight: 120, alignItems: 'flex-start', borderRadius: radios.boton, paddingVertical: 8 },
  entrada: { flex: 1, fontSize: 15, color: colores.tinta, marginLeft: 10, paddingVertical: 0, minWidth: 0, height: '100%', outlineWidth: 0, ...web },
  entradaVarias: { height: undefined, minHeight: 100, paddingTop: 10, textAlignVertical: 'top' },
});
