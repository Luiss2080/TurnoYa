import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

import { usePreferencias } from '../../lib/preferencias';

/** Devuelve true si el usuario pidió reducir el movimiento en el sistema o en las preferencias de la app. */
export function useReducirMovimiento() {
  const [reducir, setReducir] = useState(false);
  const { reducirAnimaciones } = usePreferencias();
  useEffect(() => {
    let activo = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((valor) => activo && setReducir(valor))
      .catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReducir);
    return () => {
      activo = false;
      sub.remove();
    };
  }, []);
  return reducir || reducirAnimaciones;
}
