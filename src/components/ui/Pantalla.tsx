import type { ReactElement, ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, type RefreshControlProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ANCHO_MAXIMO, useDisposicion } from '../../ui/responsivo';
import { espacios } from '../../ui/tokens';

type Props = {
  /** La cabecera (normalmente un EncabezadoApp). */
  encabezado: ReactNode;
  children: ReactNode;
  /** Cuánto sube el contenido sobre la cabecera; igual al `solape` del EncabezadoApp. */
  solape?: number;
  refreshControl?: ReactElement<RefreshControlProps>;
  /** Zona fija abajo (por ejemplo el botón Guardar). */
  pie?: ReactNode;
  /** La pantalla va dentro de las pestañas: deja lugar para la barra flotante. */
  conBarraInferior?: boolean;
};

/** Marco común: fondo claro, cabecera de marca y contenido que se monta encima con scroll. */
export function Pantalla({ encabezado, children, solape = 32, refreshControl, pie, conBarraInferior }: Props) {
  const { bottom } = useSafeAreaInsets();
  const { tablet } = useDisposicion();
  const abajo = conBarraInferior ? 110 + bottom : espacios.xxl + (pie ? 0 : bottom);
  return (
    <KeyboardAvoidingView className="flex-1 bg-fondo dark:bg-noche-fondo" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {encabezado}
      {/* El margen va en una vista envolvente: en web, el ScrollView aplicaba su marginTop
          también al contenido, que quedaba recortado arriba. */}
      <View className="flex-1 z-[1]" style={{ marginTop: -solape }}>
        <ScrollView
          className="flex-1 z-[1]"
          contentContainerStyle={[estilos.contenido, tablet && estilos.contenidoAncho, { paddingBottom: abajo }]}
          refreshControl={refreshControl}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      </View>
      {pie ? (
        <View className="px-[20px] pt-[12px] bg-white dark:bg-noche-superficie rounded-tl-[24px] rounded-tr-[24px]" style={[estilos.pie, { paddingBottom: bottom + espacios.m }]}>
          <View className="w-full self-center" style={estilos.pieInterior}>{pie}</View>
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  contenido: { paddingHorizontal: espacios.l, gap: espacios.l },
  contenidoAncho: { width: '100%', maxWidth: ANCHO_MAXIMO, alignSelf: 'center', paddingHorizontal: espacios.xxl },
  pieInterior: { maxWidth: ANCHO_MAXIMO / 1.5 },
  pie: { shadowColor: '#0F172A', shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: -4 }, elevation: 8 },
});
