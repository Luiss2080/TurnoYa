import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

import { Punto } from './GraficoBarras';
import { useProgreso } from './progreso';
import { Text } from '../ui/Texto';
import { useTema } from '../../ui/tema';

export type Porcion = { clave: string; etiqueta: string; valor: number; color: string };

type Props = { datos: Porcion[]; tamano?: number; grosor?: number; centro: string; subtitulo?: string; descripcion: string };

/** Dona que se dibuja girando al aparecer, con total en el centro y leyenda al lado. */
export function GraficoDona({ datos, tamano = 150, grosor = 20, centro, subtitulo, descripcion }: Props) {
  const p = useProgreso(1000, datos.map((d) => d.valor).join(','));
  const { c: tema } = useTema();
  const r = (tamano - grosor) / 2;
  const c = 2 * Math.PI * r;
  const total = datos.reduce((s, d) => s + d.valor, 0) || 1;
  // Dónde empieza cada porción (fracción acumulada de las anteriores).
  const inicios = datos.map((_, i) => datos.slice(0, i).reduce((a, d) => a + d.valor / total, 0));
  return (
    <View className="flex-row items-center gap-[18px] flex-wrap justify-center" accessible accessibilityRole="image" accessibilityLabel={`${descripcion}: ${datos.map((d) => `${d.etiqueta} ${d.valor}`).join(', ')}`}>
      <View style={{ width: tamano, height: tamano }}>
        <Svg width={tamano} height={tamano} style={{ transform: [{ rotate: '-90deg' }] }}>
          <G>
            <Circle cx={tamano / 2} cy={tamano / 2} r={r} stroke={tema.suave} strokeWidth={grosor} fill="none" />
            {datos.map((d, i) => {
              const largo = (d.valor / total) * c * p;
              const desplazamiento = -inicios[i] * c * p;
              return (
                <Circle
                  key={d.clave}
                  cx={tamano / 2}
                  cy={tamano / 2}
                  r={r}
                  stroke={d.color}
                  strokeWidth={grosor}
                  fill="none"
                  strokeDasharray={`${Math.max(largo - 2, 0)} ${c}`}
                  strokeDashoffset={desplazamiento}
                  strokeLinecap="butt"
                />
              );
            })}
          </G>
        </Svg>
        <View className="items-center justify-center" style={StyleSheet.absoluteFill}>
          <Text className="text-[26px] font-black text-tinta dark:text-noche-tinta">{centro}</Text>
          {subtitulo ? <Text className="text-[11.5px] text-gris dark:text-noche-gris font-bold">{subtitulo}</Text> : null}
        </View>
      </View>
      <View className="flex-1 min-w-[140px] gap-[8px]">
        {datos.map((d) => (
          <View key={d.clave} className="flex-row items-center justify-between gap-[8px]">
            <Punto color={d.color} texto={d.etiqueta} />
            <Text className="text-[14px] font-extrabold text-tinta dark:text-noche-tinta">{d.valor}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
