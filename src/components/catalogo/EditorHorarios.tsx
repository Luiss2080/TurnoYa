import { Ionicons } from '@expo/vector-icons';
import { Pressable, Switch, TextInput, View } from 'react-native';

import { Separador } from '../ui';
import { Text } from '../ui/Texto';
import { DIAS_SEMANA, normalizarHora, type Tramo } from '../../lib/agenda';
import { useTema } from '../../ui/tema';
import { colores } from '../../ui/tokens';

export type TramoDia = Tramo & { dia: number };

type Props = { tramos: TramoDia[]; onCambiar: (t: TramoDia[]) => void; error?: string };

/** Horario de atención por día: interruptor del día y uno o más tramos «desde – hasta». */
export function EditorHorarios({ tramos, onCambiar, error }: Props) {
  const { c } = useTema();
  const delDia = (d: number) => tramos.map((t, i) => ({ t, i })).filter((x) => x.t.dia === d);
  const cambiar = (i: number, k: 'desde' | 'hasta', v: string) => onCambiar(tramos.map((t, j) => (j === i ? { ...t, [k]: v } : t)));
  const normalizar = (i: number, k: 'desde' | 'hasta') => {
    const h = normalizarHora(tramos[i][k]);
    if (h) cambiar(i, k, h);
  };
  const entrada = 'w-[74px] h-[44px] rounded-campo border-[1.5px] border-linea dark:border-noche-linea text-center text-[15px] font-bold text-tinta dark:text-noche-tinta bg-fondo dark:bg-noche-fondo';
  return (
    <View>
      {DIAS_SEMANA.map((d, k) => {
        const lista = delDia(d.valor);
        const abierto = lista.length > 0;
        return (
          <View key={d.valor}>
            {k > 0 ? <Separador /> : null}
            <View className="flex-row items-center py-[8px]">
              <Text className="flex-1 text-[15px] font-extrabold text-tinta dark:text-noche-tinta">{d.texto}</Text>
              {!abierto ? <Text className="text-[13px] text-gris dark:text-noche-gris mr-[8px]">Cerrado</Text> : null}
              <Switch
                value={abierto}
                accessibilityLabel={`Atiende el ${d.texto}`}
                onValueChange={(v) => onCambiar(v ? [...tramos, { dia: d.valor, desde: '09:00', hasta: '13:00' }] : tramos.filter((t) => t.dia !== d.valor))}
                trackColor={{ true: colores.secundario, false: colores.linea }}
                thumbColor={colores.blanco}
              />
            </View>
            {lista.map(({ t, i }) => (
              <View key={i} className="flex-row items-center gap-[8px] pb-[8px]">
                <TextInput className={entrada} value={t.desde} onChangeText={(v) => cambiar(i, 'desde', v)} onBlur={() => normalizar(i, 'desde')} accessibilityLabel={`${d.texto}: desde`} keyboardType="numbers-and-punctuation" maxLength={5} placeholderTextColor={c.gris} />
                <Text className="text-gris dark:text-noche-gris">a</Text>
                <TextInput className={entrada} value={t.hasta} onChangeText={(v) => cambiar(i, 'hasta', v)} onBlur={() => normalizar(i, 'hasta')} accessibilityLabel={`${d.texto}: hasta`} keyboardType="numbers-and-punctuation" maxLength={5} placeholderTextColor={c.gris} />
                <Pressable onPress={() => onCambiar(tramos.filter((_, j) => j !== i))} accessibilityRole="button" accessibilityLabel="Quitar este tramo" className="w-[44px] h-[44px] items-center justify-center">
                  <Ionicons name="remove-circle-outline" size={22} color={colores.peligro} />
                </Pressable>
              </View>
            ))}
            {abierto ? (
              <Pressable onPress={() => onCambiar([...tramos, { dia: d.valor, desde: '15:00', hasta: '19:00' }])} accessibilityRole="button" accessibilityLabel={`Agregar otro tramo el ${d.texto}`} className="flex-row items-center gap-[6px] pb-[10px] min-h-[36px]">
                <Ionicons name="add-circle-outline" size={18} color={c.marca} />
                <Text className="text-[13.5px] font-bold text-oscuro dark:text-noche-marca">Otro tramo</Text>
              </Pressable>
            ) : null}
          </View>
        );
      })}
      {error ? <Text className="text-[13px] font-bold text-peligro dark:text-noche-peligro mt-[6px]">{error}</Text> : null}
    </View>
  );
}
