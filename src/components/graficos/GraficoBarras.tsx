import { useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import Svg, { Defs, G, LinearGradient, Line, Rect, Stop, Text as SvgText } from 'react-native-svg';

import { colores } from '../../ui/tokens';
import { useProgreso } from './progreso';
import { Text } from '../ui/Texto';
import { useTema } from '../../ui/tema';

export type Barra = { clave: string; etiqueta: string; valor: number; /** Parte resaltada dentro de la barra (por ejemplo, «al día»). */ parte?: number };

type Props = { datos: Barra[]; alto?: number; color?: [string, string]; colorParte?: string; descripcion: string };

/** Barras verticales que crecen al aparecer; con `parte`, cada barra muestra el total claro y la parte en color. */
export function GraficoBarras({ datos, alto = 180, color = [colores.primario, colores.oscuro], colorParte = colores.exito, descripcion }: Props) {
  const [ancho, setAncho] = useState(0);
  const { c: tema } = useTema();
  const p = useProgreso(900, datos.map((d) => d.valor).join(','));
  const maximo = Math.max(1, ...datos.map((d) => d.valor));
  const arriba = 18;
  const abajo = 24;
  const util = alto - arriba - abajo;
  const paso = datos.length ? ancho / datos.length : 0;
  const anchoBarra = Math.min(42, paso * 0.56);
  const conParte = datos.some((d) => d.parte !== undefined);

  return (
    <View onLayout={(e: LayoutChangeEvent) => setAncho(e.nativeEvent.layout.width)} accessible accessibilityRole="image" accessibilityLabel={`${descripcion}: ${datos.map((d) => `${d.etiqueta} ${d.valor}`).join(', ')}`}>
      {ancho > 0 ? (
        <Svg width={ancho} height={alto}>
          <Defs>
            <LinearGradient id="barra" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={color[0]} />
              <Stop offset="1" stopColor={color[1]} />
            </LinearGradient>
          </Defs>
          {[0.25, 0.5, 0.75, 1].map((f) => (
            <Line key={f} x1={0} x2={ancho} y1={arriba + util * (1 - f)} y2={arriba + util * (1 - f)} stroke={tema.linea} strokeDasharray="4 6" strokeWidth={1} />
          ))}
          {datos.map((d, i) => {
            const h = (d.valor / maximo) * util * p;
            const x = i * paso + (paso - anchoBarra) / 2;
            const hp = d.parte !== undefined ? (d.parte / maximo) * util * p : 0;
            return (
              <G key={d.clave}>
                <Rect x={x} y={arriba + util - h} width={anchoBarra} height={Math.max(h, 0)} rx={8} fill={conParte ? tema.rosa : 'url(#barra)'} />
                {conParte ? <Rect x={x} y={arriba + util - hp} width={anchoBarra} height={Math.max(hp, 0)} rx={8} fill={colorParte} /> : null}
                <SvgText x={x + anchoBarra / 2} y={arriba + util - h - 5} fontSize={12} fontWeight="800" fill={tema.tinta} textAnchor="middle" opacity={p}>
                  {String(d.valor)}
                </SvgText>
                <SvgText x={x + anchoBarra / 2} y={alto - 6} fontSize={11.5} fill={tema.gris} textAnchor="middle">
                  {d.etiqueta.length > 9 ? `${d.etiqueta.slice(0, 8)}.` : d.etiqueta}
                </SvgText>
              </G>
            );
          })}
        </Svg>
      ) : (
        <View style={{ height: alto }} />
      )}
      {conParte ? (
        <View className="flex-row gap-[16px] mt-[6px] justify-center">
          <Punto color={colorParte} texto="Al día" />
          <Punto color={tema.rosa} texto="Total" />
        </View>
      ) : null}
    </View>
  );
}

export function Punto({ color, texto }: { color: string; texto: string }) {
  return (
    <View className="flex-row items-center gap-[6px]">
      <View className="w-[10px] h-[10px] rounded-[5px]" style={{ backgroundColor: color }} />
      <Text className="text-[12.5px] text-gris dark:text-noche-gris font-semibold">{texto}</Text>
    </View>
  );
}
