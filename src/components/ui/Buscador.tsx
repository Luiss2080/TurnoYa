import { Ionicons } from '@expo/vector-icons';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { TextInput } from './Texto';
import { useTema } from '../../ui/tema';

type Props = { valor: string; onCambiar: (texto: string) => void; placeholder?: string };

/** Campo de búsqueda en píldora con lupa y botón para borrar. */
export function Buscador({ valor, onCambiar, placeholder = 'Buscar' }: Props) {
  const { c } = useTema();
  return (
    <View className="flex-row items-center bg-fondo dark:bg-noche-fondo rounded-pildora border-[1.5px] border-linea dark:border-noche-linea px-[16px] h-[50px]">
      <Ionicons name="search" size={20} color={c.gris} />
      <TextInput
        value={valor}
        onChangeText={onCambiar}
        placeholder={placeholder}
        placeholderTextColor={c.gris}
        accessibilityLabel={placeholder}
        returnKeyType="search"
        autoCorrect={false}
        className="flex-1 ml-[8px] text-[15px] text-tinta dark:text-noche-tinta py-0 min-w-[0px] h-full" style={estilos.entrada}
      />
      {valor ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Borrar búsqueda" onPress={() => onCambiar('')} hitSlop={10}>
          <Ionicons name="close-circle" size={20} color={c.gris} />
        </Pressable>
      ) : null}
    </View>
  );
}

/** En el navegador de pruebas, sin el contorno negro del foco (el borde de la caja ya lo marca). */
const web = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : {};

const estilos = StyleSheet.create({
  entrada: { outlineWidth: 0, ...web },
});
