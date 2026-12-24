import { Children, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { useDisposicion } from '../../ui/responsivo';
import { espacios } from '../../ui/tokens';

type Props = {
  children: ReactNode;
  /** Columnas fijas; por defecto 1 en celular, 2 en tableta y 3 en pantallas anchas. */
  columnas?: number;
  /** Máximo de columnas aunque la pantalla dé para más. */
  maximo?: number;
  separacion?: number;
  style?: StyleProp<ViewStyle>;
};

/** Reparte los hijos en columnas iguales según el ancho de la pantalla. */
export function Rejilla({ children, columnas, maximo = 3, separacion = espacios.l, style }: Props) {
  const d = useDisposicion();
  const n = Math.max(1, Math.min(columnas ?? d.columnas, maximo));
  const hijos = Children.toArray(children).filter(Boolean);
  if (n === 1) return <View style={[{ gap: separacion }, style]}>{hijos}</View>;
  // Cada celda lleva medio margen a cada lado y la fila los compensa: columnas iguales sin cálculos de ancho.
  return (
    <View className="flex-row flex-wrap items-stretch" style={[{ rowGap: separacion, marginHorizontal: -separacion / 2 }, style]}>
      {hijos.map((h, i) => (
        <View key={i} style={{ width: `${100 / n}%`, paddingHorizontal: separacion / 2 }}>
          {h}
        </View>
      ))}
    </View>
  );
}

/** Dos campos lado a lado en tableta; uno debajo del otro en el celular. */
export function FilaCampos({ children }: { children: ReactNode }) {
  const { tablet } = useDisposicion();
  if (!tablet) return <View style={{ gap: espacios.l }}>{children}</View>;
  return (
    <View className="flex-row gap-[16px] items-start">
      {Children.toArray(children)
        .filter(Boolean)
        .map((h, i) => (
          <View key={i} className="flex-1 min-w-[0px]">
            {h}
          </View>
        ))}
    </View>
  );
}
