import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Carga datos cada vez que la pantalla gana el foco (al volver de un formulario se ven los cambios)
 * y cuando cambia alguna dependencia (por ejemplo, la semana elegida).
 * Devuelve `datos` (null mientras carga), `error` y `recargar`.
 */
export function useDatos<T>(cargar: () => Promise<T>, deps: unknown[]) {
  const [datos, setDatos] = useState<T | null>(null);
  const [error, setError] = useState(false);
  const vivo = useRef(true);
  const funcion = useRef(cargar);
  const primera = useRef(true);

  useEffect(() => {
    funcion.current = cargar;
  });

  const recargar = useCallback(async () => {
    try {
      const d = await funcion.current();
      if (vivo.current) {
        setDatos(d);
        setError(false);
      }
    } catch (e) {
      console.error(e);
      if (vivo.current) setError(true);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      vivo.current = true;
      recargar();
      return () => {
        vivo.current = false;
      };
    }, [recargar]),
  );

  useEffect(() => {
    if (primera.current) {
      primera.current = false;
      return;
    }
    recargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { datos, error, recargar };
}
