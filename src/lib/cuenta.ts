/** Validaciones de las cuentas locales (lógica pura, sin almacenamiento). */
export type ErroresCuenta = { usuario?: string; clave?: string };

const USUARIO = /^[\p{L}\d._@-]{3,30}$/u;

/** Usuario de 3 a 30 caracteres (letras, números, punto, guion o @) y contraseña de 6 o más. */
export function validarCredenciales(usuario: string, clave: string): ErroresCuenta {
  const errores: ErroresCuenta = {};
  if (!usuario.trim()) errores.usuario = 'Completa este campo';
  else if (!USUARIO.test(usuario.trim())) errores.usuario = 'Usa 3 a 30 letras, números, punto o guion';
  if (!clave) errores.clave = 'Completa este campo';
  else if (clave.length < 6) errores.clave = 'Mínimo 6 caracteres';
  return errores;
}

export type FormRegistro = { nombre: string; usuario: string; clave: string; confirmar: string };
export type ErroresRegistro = Partial<Record<keyof FormRegistro, string>>;

/** Crear cuenta (dueño) o encargado: nombre visible, usuario y contraseña repetida. */
export function validarRegistro(f: FormRegistro): ErroresRegistro {
  const errores: ErroresRegistro = { ...validarCredenciales(f.usuario, f.clave) };
  const nombre = f.nombre.trim();
  if (!nombre) errores.nombre = 'Completa este campo';
  else if (nombre.length > 60) errores.nombre = 'Máximo 60 caracteres';
  if (!errores.clave && f.confirmar !== f.clave) errores.confirmar = 'Las contraseñas no coinciden';
  if (!f.confirmar && !errores.confirmar && !errores.clave) errores.confirmar = 'Completa este campo';
  return errores;
}

export type FormCambioClave = { actual: string; nueva: string; confirmar: string };
export type ErroresCambioClave = Partial<Record<keyof FormCambioClave, string>>;

export function validarCambioClave(f: FormCambioClave): ErroresCambioClave {
  const errores: ErroresCambioClave = {};
  if (!f.actual) errores.actual = 'Completa este campo';
  if (!f.nueva) errores.nueva = 'Completa este campo';
  else if (f.nueva.length < 6) errores.nueva = 'Mínimo 6 caracteres';
  else if (f.nueva === f.actual) errores.nueva = 'Debe ser distinta de la actual';
  if (!errores.nueva && f.confirmar !== f.nueva) errores.confirmar = 'Las contraseñas no coinciden';
  return errores;
}

/** Alfabeto sin letras ni números que se confunden (0/O, 1/I/L). */
export const ALFABETO_CODIGO = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

/** Código de recuperación «XXXX-XXXX» a partir de bytes aleatorios. */
export function codigoDesdeBytes(bytes: ArrayLike<number>): string {
  let c = '';
  for (let i = 0; i < 8; i++) c += ALFABETO_CODIGO[bytes[i] % ALFABETO_CODIGO.length];
  return `${c.slice(0, 4)}-${c.slice(4)}`;
}

/** Mayúsculas y sin guiones ni espacios, para comparar el código que escribe la persona. */
export function normalizarCodigo(codigo: string): string {
  return codigo.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/** Bytes a hexadecimal (para la sal). */
export function aHex(bytes: ArrayLike<number>): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Rondas de SHA-256 sobre «sal:clave» (estirado simple; todo queda en el teléfono). */
export const RONDAS = 64;

export async function derivarHash(sal: string, secreto: string, sha256: (texto: string) => Promise<string>, rondas = RONDAS): Promise<string> {
  let h = await sha256(`${sal}:${secreto}`);
  for (let i = 1; i < rondas; i++) h = await sha256(`${sal}:${h}`);
  return h;
}
