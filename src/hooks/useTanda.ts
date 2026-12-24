import { useState } from 'react';

import { TANDA, tanda } from '../lib/listas';

/**
 * Muestra la lista por tandas de 40. Vuelve a la primera tanda cuando cambia `clave`
 * (la búsqueda, el filtro o el orden), para no dibujar de golpe cientos de filas.
 */
export function useTanda<T>(lista: readonly T[], clave: string) {
  const [estado, setEstado] = useState({ clave, cuantas: TANDA });
  // Si cambió la clave se empieza de nuevo (se calcula al dibujar, sin un efecto extra).
  const cuantas = estado.clave === clave ? estado.cuantas : TANDA;
  const { visibles, quedan } = tanda(lista, cuantas);
  return { visibles, quedan, verMas: () => setEstado({ clave, cuantas: cuantas + TANDA }) };
}
