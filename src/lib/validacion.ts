/** Validación de los formularios (RB-01, RB-02, RB-03): devuelve un error por campo. */
import { esHora } from './agenda';
import { fechaValida } from './fechas';
import { telefonoWhatsApp } from './mensajes';
import { leerMonto } from './pagos';

export const FALTA = 'Completa este campo';

export type Errores<T> = Partial<Record<keyof T, string>>;

export function texto(valor: string, max: number, obligatorio = true): string | undefined {
  const v = valor.trim();
  if (!v) return obligatorio ? FALTA : undefined;
  if (v.length > max) return `Máximo ${max} caracteres`;
  return undefined;
}

const telefono = (t: string, obligatorio = false) => {
  if (!t.trim()) return obligatorio ? FALTA : undefined;
  return telefonoWhatsApp(t) ? undefined : 'Escribe 8 dígitos (o el número con código de país)';
};

export type FormCliente = { nombre: string; telefono: string; nota: string };

export function validarCliente(f: FormCliente): Errores<FormCliente> {
  const e: Errores<FormCliente> = {};
  const n = texto(f.nombre, 60);
  if (n) e.nombre = n;
  const t = telefono(f.telefono);
  if (t) e.telefono = t;
  const no = texto(f.nota, 200, false);
  if (no) e.nota = no;
  return e;
}

export type FormServicio = { nombre: string; categoria: string; minutos: string; precio: string; descripcion: string };

export function validarServicio(f: FormServicio): Errores<FormServicio> {
  const e: Errores<FormServicio> = {};
  const n = texto(f.nombre, 50);
  if (n) e.nombre = n;
  if (!f.categoria) e.categoria = 'Elige la categoría';
  const m = Number(f.minutos);
  if (!f.minutos.trim()) e.minutos = FALTA;
  else if (!Number.isInteger(m) || m < 5 || m > 480) e.minutos = 'Minutos enteros entre 5 y 480';
  const p = leerMonto(f.precio);
  if (p === null) e.precio = FALTA;
  else if (Number.isNaN(p) || p < 0) e.precio = 'Monto en Bs mayor o igual a 0';
  else if (p > 100000) e.precio = 'Revisa el monto';
  const d = texto(f.descripcion, 200, false);
  if (d) e.descripcion = d;
  return e;
}

export type FormProfesional = { nombre: string; especialidad: string; telefono: string };

export function validarProfesional(f: FormProfesional): Errores<FormProfesional> {
  const e: Errores<FormProfesional> = {};
  const n = texto(f.nombre, 50);
  if (n) e.nombre = n;
  const s = texto(f.especialidad, 50, false);
  if (s) e.especialidad = s;
  const t = telefono(f.telefono);
  if (t) e.telefono = t;
  return e;
}

export type FormReserva = { servicioId: number | null; profesionalId: number | null; fecha: string; hora: string; clienteId: number | null; anticipo: string; precio: number };

/** Reserva: todo elegido, fecha y hora válidas y anticipo entre 0 y el precio (RB-02). */
export function validarReserva(f: FormReserva): Errores<FormReserva> {
  const e: Errores<FormReserva> = {};
  if (!f.servicioId) e.servicioId = 'Elige el servicio';
  if (!f.profesionalId) e.profesionalId = 'Elige el profesional';
  if (!fechaValida(f.fecha)) e.fecha = 'Elige el día';
  if (!esHora(f.hora)) e.hora = 'Elige una hora disponible';
  if (!f.clienteId) e.clienteId = 'Elige el cliente';
  const a = leerMonto(f.anticipo);
  if (a !== null && (Number.isNaN(a) || a < 0)) e.anticipo = 'Escribe un monto en Bs';
  else if (a !== null && a > f.precio) e.anticipo = 'El anticipo no puede pasar del precio';
  return e;
}

export type FormNegocio = { nombre: string; rubro: string; telefono: string; direccion: string };

export function validarNegocio(f: FormNegocio): Errores<FormNegocio> {
  const e: Errores<FormNegocio> = {};
  const n = texto(f.nombre, 60);
  if (n) e.nombre = n;
  if (!f.rubro) e.rubro = 'Elige el rubro';
  const t = telefono(f.telefono);
  if (t) e.telefono = t;
  const d = texto(f.direccion, 120, false);
  if (d) e.direccion = d;
  return e;
}

export type FormMovimiento = { tipo: string; concepto: string; monto: string; medio: string };

export function validarMovimiento(f: FormMovimiento): Errores<FormMovimiento> {
  const e: Errores<FormMovimiento> = {};
  if (f.tipo !== 'ingreso' && f.tipo !== 'egreso') e.tipo = 'Elige si entra o sale';
  const c = texto(f.concepto, 60);
  if (c) e.concepto = c;
  const m = leerMonto(f.monto);
  if (m === null) e.monto = FALTA;
  else if (Number.isNaN(m) || m <= 0) e.monto = 'Escribe un monto en Bs mayor a 0';
  if (!f.medio) e.medio = 'Elige el medio';
  return e;
}
