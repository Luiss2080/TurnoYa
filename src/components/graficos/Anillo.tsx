import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

import { colores } from '../../ui/tokens';
import { useProgreso } from './progreso';
import { Text } from '../ui/Texto';
import { useTema } from '../../ui/tema';

type Props = { porcentaje: number; tamano?: number; grosor?: number; etiqueta: string };

/** Anillo de progreso que se llena al aparecer (por ejemplo, el cumplimiento del calendario). */
export function Anillo({ porcentaje, tamano = 120, grosor = 14, etiqueta }: Props) {
  const p = useProgreso(1100, porcentaje);
  const { c: tema } = useTema();
  const r = (tamano - grosor) / 2;
  const c = 2 * Math.PI * r;
  const valor = Math.max(0, Math.min(100, porcentaje));
  const color = valor >= 80 ? [colores.exito, colores.exitoOscuro] : valor >= 50 ? [colores.aviso, colores.avisoOscuro] : ['#F87171', colores.peligro];
  return (
    <View style={{ width: tamano, height: tamano }} accessible accessibilityRole="image" accessibilityLabel={`${etiqueta}: ${valor} %`}>
      <Svg width={tamano} height={tamano} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Defs>
          <LinearGradient id="anillo" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={color[0]} />
            <Stop offset="1" stopColor={color[1]} />
          </LinearGradient>
        </Defs>
        <Circle cx={tamano / 2} cy={tamano / 2} r={r} stroke={tema.suave} strokeWidth={grosor} fill="none" />
        <Circle cx={tamano / 2} cy={tamano / 2} r={r} stroke="url(#anillo)" strokeWidth={grosor} fill="none" strokeLinecap="round" strokeDasharray={`${(valor / 100) * c * p} ${c}`} />
      </Svg>
      <View className="items-center justify-center" style={StyleSheet.absoluteFill}>
        <Text className="text-[24px] font-black text-tinta dark:text-noche-tinta">{Math.round(valor * p)}%</Text>
      </View>
    </View>
  );
}
