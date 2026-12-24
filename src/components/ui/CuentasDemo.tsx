import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { colores } from '../../ui/tokens';
import { Pulsa } from './Pulsa';
import { Text } from './Texto';

export type CuentaDemo = {
  /** Texto corto del chip, por ejemplo «Dueña». */
  etiqueta: string;
  /** Rol o detalle debajo, por ejemplo «Con morosos». */
  detalle: string;
  icono: keyof typeof Ionicons.glyphMap;
  usuario: string;
  clave: string;
};

type Props = {
  cuentas: CuentaDemo[];
  /** Rellena el formulario; el usuario luego pulsa «Iniciar sesión». */
  onElegir: (cuenta: CuentaDemo) => void;
  /** Usuario de la cuenta elegida, para marcarla. */
  elegida?: string;
};

/**
 * Fila de cuentas de prueba: al tocar una, se rellenan usuario y contraseña (no entra sola).
 * Solo se muestra en desarrollo (__DEV__): en la app publicada no aparece.
 */
export function CuentasDemo({ cuentas, onElegir, elegida }: Props) {
  if (!__DEV__) return null;
  return (
    <View className="gap-[8px]">
      <View className="flex-row items-center gap-[6px]">
        <Ionicons name="flash" size={15} color={colores.aviso} />
        <Text className="text-[12.5px] font-extrabold text-gris dark:text-noche-gris tracking-[0.3px]">Acceso rápido de prueba</Text>
      </View>
      {/* Fila que pasa a la línea siguiente si no caben (en web, un ScrollView horizontal
          se desplazaba al tocar y cortaba el primer chip). */}
      <View className="flex-row flex-wrap gap-[8px]">
        {cuentas.map((c) => {
          const activa = c.usuario === elegida;
          return (
            <Pulsa
              key={c.usuario}
              accessibilityLabel={`Rellenar con la cuenta ${c.etiqueta}, ${c.detalle}`}
              accessibilityState={{ selected: activa }}
              onPress={() => onElegir(c)}
              className={`py-[7px] pl-[7px] pr-[14px] rounded-pildora border-[1.5px] ${activa ? 'border-secundario bg-rosa-suave dark:bg-noche-suave' : 'border-linea dark:border-noche-linea bg-white dark:bg-noche-superficie'}`}
            >
              <View className="flex-row items-center gap-[8px]">
                <View className={`w-[30px] h-[30px] rounded-[15px] items-center justify-center ${activa ? 'bg-secundario' : 'bg-rosa-claro dark:bg-noche-rosa'}`}>
                  <Ionicons name={c.icono} size={16} color={activa ? colores.blanco : colores.secundario} />
                </View>
                <View>
                  <Text className={`text-[13.5px] font-extrabold ${activa ? 'text-secundario' : 'text-tinta dark:text-noche-tinta'}`}>{c.etiqueta}</Text>
                  <Text className={`text-[11.5px] mt-[1px] ${activa ? 'text-profundo dark:text-noche-marca' : 'text-gris dark:text-noche-gris'}`} numberOfLines={1}>
                    {c.detalle}
                  </Text>
                </View>
              </View>
            </Pulsa>
          );
        })}
      </View>
    </View>
  );
}
