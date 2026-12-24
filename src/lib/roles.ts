/** Roles de las cuentas locales y qué puede hacer cada uno. */
export type Rol = 'dueno' | 'profesional' | 'cliente';

export type Accion =
  | 'verAgendaCompleta'
  | 'gestionarTurnos'
  | 'gestionarClientes'
  | 'gestionarCatalogo'
  | 'gestionarEspera'
  | 'verCaja'
  | 'cerrarCaja'
  | 'verEstadisticas'
  | 'reservarPropio'
  | 'gestionarEquipo'
  | 'datosNegocio'
  | 'respaldo'
  | 'borrar';

const PERMISOS: Record<Rol, readonly Accion[]> = {
  dueno: [
    'verAgendaCompleta',
    'gestionarTurnos',
    'gestionarClientes',
    'gestionarCatalogo',
    'gestionarEspera',
    'verCaja',
    'cerrarCaja',
    'verEstadisticas',
    'gestionarEquipo',
    'datosNegocio',
    'respaldo',
    'borrar',
  ],
  // El profesional atiende: ve la agenda del local, da turnos, cobra y anota en la lista de espera; no configura el negocio.
  profesional: ['verAgendaCompleta', 'gestionarTurnos', 'gestionarClientes', 'gestionarEspera', 'verCaja', 'verEstadisticas'],
  // El cliente reserva, cancela o reprograma lo suyo y ve su historial.
  cliente: ['reservarPropio'],
};

export function puede(rol: Rol, accion: Accion): boolean {
  return PERMISOS[rol].includes(accion);
}

export function esPersonal(rol: Rol): boolean {
  return rol !== 'cliente';
}

export function etiquetaRol(rol: Rol): string {
  return rol === 'dueno' ? 'Encargado/a' : rol === 'profesional' ? 'Profesional' : 'Cliente';
}
