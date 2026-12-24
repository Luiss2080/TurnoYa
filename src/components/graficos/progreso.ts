import { useEffect, useState } from 'react';

import { useReducirMovimiento } from '../ui/movimiento';

/** Va de 0 a 1 en `duracion` ms al montar (o cuando cambia `clave`). Con «reducir movimiento» queda en 1. */
export function useProgreso(duracion = 900, clave: unknown = 0, retraso = 0): number {
  const reducir = useReducirMovimiento();
  const [p, setP] = useState(0);
  useEffect(() => {
    if (reducir) return;
    let marco = 0;
    const inicio = Date.now() + retraso;
    const paso = () => {
      const t = Math.max(0, Math.min(1, (Date.now() - inicio) / duracion));
      setP(1 - Math.pow(1 - t, 3));
      if (t < 1) marco = requestAnimationFrame(paso);
    };
    marco = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(marco);
  }, [reducir, duracion, clave, retraso]);
  return reducir ? 1 : p;
}
