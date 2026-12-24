import { useEffect, useRef, useState } from 'react';
import { type StyleProp, type TextStyle } from 'react-native';

import { useReducirMovimiento } from './movimiento';
import { Text } from './Texto';
import { useTema } from '../../ui/tema';

type Props = {
  valor: number;
  style?: StyleProp<TextStyle>;
  /** Da formato al número (por ejemplo, monto o porcentaje). */
  formato?: (n: number) => string;
  duracion?: number;
  accessibilityLabel?: string;
};

/** Número que sube desde el valor anterior hasta el nuevo con una curva suave. Respeta «reducir movimiento». */
export function Contador({ valor, style, formato = (n) => String(Math.round(n)), duracion = 700, accessibilityLabel }: Props) {
  const reducir = useReducirMovimiento();
  const { c } = useTema();
  const [mostrado, setMostrado] = useState(0);
  const desde = useRef(0);

  useEffect(() => {
    if (reducir) {
      desde.current = valor;
      return;
    }
    const inicio = Date.now();
    const origen = desde.current;
    let marco = 0;
    const paso = () => {
      const t = Math.min(1, (Date.now() - inicio) / duracion);
      const curva = 1 - Math.pow(1 - t, 3);
      setMostrado(origen + (valor - origen) * curva);
      if (t < 1) marco = requestAnimationFrame(paso);
      else desde.current = valor;
    };
    marco = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(marco);
  }, [valor, reducir, duracion]);

  return (
    <Text style={[{ color: c.tinta }, style]} accessibilityLabel={accessibilityLabel ?? formato(valor)}>
      {formato(reducir ? valor : mostrado)}
    </Text>
  );
}
