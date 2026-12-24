/** Texto comparable: sin tildes ni mayúsculas. */
export function sinTildes(t: string): string {
  return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/** ¿La búsqueda aparece en alguno de los textos? Vacía coincide siempre. */
export function coincide(busqueda: string, ...textos: (string | null | undefined)[]): boolean {
  const b = sinTildes(busqueda.trim());
  if (!b) return true;
  return textos.some((t) => t && sinTildes(t).includes(b));
}
