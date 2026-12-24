import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { espacios, radios } from '../../ui/tokens';
import { BotonDegradado } from './BotonDegradado';
import { Hoja } from './Hoja';
import { IconoMarca, type VarianteIcono } from './IconoMarca';
import { Text } from './Texto';

type Props = {
  visible: boolean;
  titulo: string;
  mensaje?: string;
  icono?: keyof typeof Ionicons.glyphMap;
  variante?: VarianteIcono;
  textoAceptar?: string;
  /** Acción destructiva: botón rojo. */
  peligro?: boolean;
  onAceptar: () => void;
  /** Si se indica, aparece un botón secundario «Cancelar». */
  textoCancelar?: string;
  onCancelar?: () => void;
};

/** Diálogo centrado con el estilo de la app, en lugar de Alert.alert. */
export function DialogoApp({
  visible,
  titulo,
  mensaje,
  icono = 'information-circle-outline',
  variante = 'marca',
  textoAceptar = 'Aceptar',
  peligro,
  onAceptar,
  textoCancelar,
  onCancelar,
}: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancelar ?? onAceptar}>
      <View className="flex-1 bg-[rgba(15,23,42,0.55)] justify-center p-[24px]">
        <Hoja style={estilos.hoja} relleno={espacios.xxl}>
          <View className="items-center" accessibilityViewIsModal>
            <IconoMarca icono={icono} tamano={60} variante={peligro ? 'peligro' : variante} />
            <Text accessibilityRole="header" className="mt-[12px] text-[19px] font-extrabold text-tinta dark:text-noche-tinta text-center">
              {titulo}
            </Text>
            {mensaje ? <Text className="mt-[8px] text-[15px] text-gris dark:text-noche-gris text-center leading-[21px]">{mensaje}</Text> : null}
          </View>
          <BotonDegradado texto={textoAceptar} onPress={onAceptar} className="mt-[20px]" variante={peligro ? 'peligro' : 'marca'} />
          {textoCancelar && onCancelar ? (
            <Pressable accessibilityRole="button" onPress={onCancelar} className="mt-[12px] items-center p-[8px]">
              <Text className="text-secundario font-extrabold text-[15px]">{textoCancelar}</Text>
            </Pressable>
          ) : null}
        </Hoja>
      </View>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  hoja: { borderRadius: radios.tarjeta, maxWidth: 440, width: '100%', alignSelf: 'center' },
});
