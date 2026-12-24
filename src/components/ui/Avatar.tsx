import { Image, StyleSheet, View } from 'react-native';

import { iniciales } from '../../lib/format';
import { colores } from '../../ui/tokens';
import { Text } from './Texto';
import { useTema } from '../../ui/tema';

type Props = { nombre: string; tamano?: number; claro?: boolean; /** Foto de perfil (data URI); sin ella van las iniciales. */ foto?: string | null };

/** Círculo con las iniciales (sobre la cabecera va translúcido). */
export function Avatar({ nombre, tamano = 44, claro, foto }: Props) {
  const { c } = useTema();
  const inicial = iniciales(nombre);
  if (foto) {
    return (
      <Image
        source={{ uri: foto }}
        style={[{ width: tamano, height: tamano, borderRadius: tamano / 2 }, claro ? estilos.claro : { backgroundColor: c.rosa }]}
        accessibilityIgnoresInvertColors
        accessibilityElementsHidden
      />
    );
  }
  return (
    <View
      className={`items-center justify-center ${claro ? 'bg-[rgba(255,255,255,0.14)] border-[2px] border-[rgba(255,255,255,0.7)]' : 'bg-rosa-claro dark:bg-noche-rosa'}`} style={{ width: tamano, height: tamano, borderRadius: tamano / 2 }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Text className="font-extrabold" style={{ fontSize: tamano * 0.38, color: claro ? colores.blanco : c.marca }}>{inicial}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  claro: { backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 2, borderColor: 'rgba(255,255,255,0.7)' },
});
