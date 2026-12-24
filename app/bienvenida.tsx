import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Animated, Image, Platform, Pressable, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BotonDegradado } from '../src/components/ui';
import { useReducirMovimiento } from '../src/components/ui/movimiento';
import { cambiarPreferencias } from '../src/lib/preferencias';
import { useSesion } from '../src/lib/sesion';
import { bienvenida, proporcionBienvenida } from '../src/ui/imagenes';
import { useDisposicion } from '../src/ui/responsivo';
import { colores, espacios } from '../src/ui/tokens';
import { Text } from '../src/components/ui/Texto';
import { useTema } from '../src/ui/tema';

const PASOS = [
  { titulo: 'Tu agenda sin choques', texto: 'Servicios con su duración, horarios por profesional y horas libres calculadas solas. Nunca dos turnos a la vez.' },
  { titulo: 'Menos ausencias', texto: 'Recuerda los turnos de mañana por WhatsApp con un toque y cobra un anticipo para asegurar la reserva.' },
  { titulo: 'Ningún hueco vacío', texto: 'Si alguien cancela, la lista de espera te dice a quién ofrecerle el horario. Y la caja del día cuadra sola.' },
];

/** Bienvenida guiada de tres pasos que se ve la primera vez; «Saltar» la cierra. */
export default function Bienvenida() {
  const { c } = useTema();
  const router = useRouter();
  const sesion = useSesion();
  const { top, bottom } = useSafeAreaInsets();
  const { ancho, tablet } = useDisposicion();
  const reducir = useReducirMovimiento();
  const [paso, setPaso] = useState(0);
  const lista = useRef<{ scrollTo: (o: { x: number; animated: boolean }) => void } | null>(null);
  const [x] = useState(() => new Animated.Value(0));

  async function terminar() {
    await cambiarPreferencias({ bienvenidaVista: true });
    if (sesion) router.back();
    else router.replace('/login');
  }

  function ir(i: number) {
    lista.current?.scrollTo({ x: i * ancho, animated: !reducir });
    setPaso(i);
  }

  function alDesplazar(e: NativeSyntheticEvent<NativeScrollEvent>) {
    const i = Math.round(e.nativeEvent.contentOffset.x / Math.max(ancho, 1));
    if (i !== paso) setPaso(i);
  }

  const anchoImagen = Math.min(ancho - espacios.xxl * 2, tablet ? 560 : 420);
  return (
    <View className="flex-1 bg-fondo dark:bg-noche-fondo">
      <LinearGradient colors={[colores.profundo, colores.oscuro, c.fondo]} locations={[0, 0.42, 0.75]} style={StyleSheet.absoluteFill} />
      <View className="flex-row items-center justify-between px-[20px]" style={{ paddingTop: top + espacios.m }}>
        <Text className="text-white text-[20px] font-black">TurnoYa</Text>
        <Pressable onPress={terminar} accessibilityRole="button" hitSlop={10} className="py-[8px] px-[16px] rounded-pildora bg-[rgba(255,255,255,0.18)]">
          <Text className="text-white font-extrabold text-[14px]">Saltar</Text>
        </Pressable>
      </View>
      <Animated.ScrollView
        ref={lista as never}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x } } }], { useNativeDriver: false, listener: alDesplazar })}
        scrollEventThrottle={16}
      >
        {PASOS.map((p, i) => {
          const rango = [(i - 1) * ancho, i * ancho, (i + 1) * ancho];
          const escala = reducir ? 1 : x.interpolate({ inputRange: rango, outputRange: [0.85, 1, 0.85], extrapolate: 'clamp' });
          const opacidad = reducir ? 1 : x.interpolate({ inputRange: rango, outputRange: [0.2, 1, 0.2], extrapolate: 'clamp' });
          return (
            <View key={p.titulo} className="items-center justify-center px-[24px] gap-[24px]" style={{ width: ancho }}>
              <Animated.View style={{ transform: [{ scale: escala }], opacity: opacidad }}>
                <Image source={bienvenida[i]} style={{ width: anchoImagen, height: anchoImagen / proporcionBienvenida }} resizeMode="contain" accessibilityIgnoresInvertColors />
              </Animated.View>
              <View className="items-center gap-[8px] bg-white dark:bg-noche-superficie rounded-tarjeta p-[20px] self-stretch" style={[estilos.textos, { maxWidth: 520 }]}>
                <Text className="text-[23px] font-black text-tinta dark:text-noche-tinta text-center" accessibilityRole="header">
                  {p.titulo}
                </Text>
                <Text className="text-[15px] text-gris dark:text-noche-gris text-center leading-[22px]">{p.texto}</Text>
              </View>
            </View>
          );
        })}
      </Animated.ScrollView>
      <View className="px-[24px] gap-[16px] items-center" style={{ paddingBottom: bottom + espacios.xl }}>
        <View className="flex-row gap-[8px] items-center" accessibilityLabel={`Paso ${paso + 1} de ${PASOS.length}`}>
          {PASOS.map((p, i) => {
            const ancho1 = reducir || Platform.OS === 'web' ? (i === paso ? 28 : 10) : x.interpolate({ inputRange: [(i - 1) * ancho, i * ancho, (i + 1) * ancho], outputRange: [10, 28, 10], extrapolate: 'clamp' });
            return (
              <Pressable key={p.titulo} onPress={() => ir(i)} accessibilityRole="button" accessibilityLabel={`Ir al paso ${i + 1}`} hitSlop={6}>
                <Animated.View className={`h-[10px] rounded-[5px] ${i === paso ? 'bg-acento' : 'bg-borde-rosa dark:bg-noche-borde'}`} style={{ width: ancho1 }} />
              </Pressable>
            );
          })}
        </View>
        <BotonDegradado
          texto={paso === PASOS.length - 1 ? 'Empezar' : 'Siguiente'}
          icono={paso === PASOS.length - 1 ? 'checkmark-circle-outline' : 'arrow-forward'}
          variante={paso === PASOS.length - 1 ? 'acento' : 'marca'}
          onPress={() => (paso === PASOS.length - 1 ? terminar() : ir(paso + 1))}
          className="self-stretch max-w-[520px] w-full" style={estilos.boton}
        />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  textos: { marginHorizontal: 'auto' as never },
  boton: { marginHorizontal: 'auto' as never },
});
