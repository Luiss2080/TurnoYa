/**
 * Listas largas por tandas: se dibujan las primeras 40 filas y «Ver más» agrega otras 40.
 * Así un negocio con 1.000 clientes abre la lista al instante (requisito «listas fluidas con 1.000 registros»).
 */
export const TANDA = 40;

export function tanda<T>(lista: readonly T[], cuantas: number): { visibles: T[]; quedan: number } {
  const n = Math.max(TANDA, cuantas);
  return { visibles: lista.slice(0, n), quedan: Math.max(0, lista.length - n) };
}

/** Cuántas filas suma el próximo «Ver más» (nunca más de las que quedan). */
export const siguienteTanda = (quedan: number) => Math.min(TANDA, quedan);
