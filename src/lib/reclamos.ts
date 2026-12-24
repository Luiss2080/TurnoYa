/** Reclamos y consultas de soporte (Ayuda): categorías, estados y validación. */
export type EstadoReclamo = 'abierto' | 'revision' | 'resuelto';

export const CATEGORIAS_RECLAMO = [
  { valor: 'atencion', texto: 'Atención', icono: 'people' },
  { valor: 'turnos', texto: 'Turnos', icono: 'calendar' },
  { valor: 'pagos', texto: 'Pagos', icono: 'cash' },
  { valor: 'app', texto: 'La app', icono: 'phone-portrait' },
  { valor: 'otro', texto: 'Otro', icono: 'chatbubble-ellipses' },
] as const;
export type CategoriaReclamo = (typeof CATEGORIAS_RECLAMO)[number]['valor'];

export const ESTADOS_RECLAMO: { valor: EstadoReclamo; texto: string }[] = [
  { valor: 'abierto', texto: 'Recibido' },
  { valor: 'revision', texto: 'En revisión' },
  { valor: 'resuelto', texto: 'Resuelto' },
];

export function textoEstadoReclamo(e: string): string {
  return ESTADOS_RECLAMO.find((x) => x.valor === e)?.texto ?? e;
}

export function textoCategoria(c: string): string {
  return CATEGORIAS_RECLAMO.find((x) => x.valor === c)?.texto ?? 'Otro';
}

/** Paso en la línea de seguimiento (0 recibido, 1 en revisión, 2 resuelto). */
export function pasoReclamo(e: string): number {
  return Math.max(0, ESTADOS_RECLAMO.findIndex((x) => x.valor === e));
}

export function validarReclamo(d: { categoria: string; asunto: string; detalle: string }): Partial<Record<'categoria' | 'asunto' | 'detalle', string>> {
  const errores: Partial<Record<'categoria' | 'asunto' | 'detalle', string>> = {};
  if (!CATEGORIAS_RECLAMO.some((c) => c.valor === d.categoria)) errores.categoria = 'Elige de qué se trata.';
  if (d.asunto.trim().length < 4) errores.asunto = 'Escribe un asunto de al menos 4 letras.';
  if (d.detalle.trim().length < 10) errores.detalle = 'Cuéntanos un poco más (al menos 10 letras).';
  return errores;
}

/** Respuesta del personal: para dar un reclamo por resuelto hay que explicar qué se hizo. */
export function validarRespuesta(estado: EstadoReclamo, respuesta: string): string | undefined {
  if (estado === 'resuelto' && respuesta.trim().length < 4) return 'Para darlo por resuelto, escribe qué se hizo.';
  return undefined;
}
