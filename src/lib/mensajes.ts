/** Mensajes por WhatsApp (HU-03 y HU-05) con plantillas editables por el negocio. */
import { textoCuando } from './turnos';

export type ClavePlantilla = 'recordatorio' | 'oferta' | 'confirmacion';

export const PLANTILLAS_BASE: Record<ClavePlantilla, string> = {
  recordatorio: 'Hola {cliente}, te recordamos tu turno de {servicio} con {profesional} el {cuando} en {negocio}. Responde SÍ para confirmar o avísanos si no puedes venir.',
  oferta: 'Hola {cliente}, se liberó un turno de {servicio} con {profesional} el {cuando} en {negocio}. ¿Lo quieres? Responde SÍ y te lo reservamos.',
  confirmacion: 'Hola {cliente}, tu turno de {servicio} con {profesional} quedó reservado para el {cuando} en {negocio}. ¡Te esperamos!',
};

export const PLANTILLAS: { clave: ClavePlantilla; titulo: string; detalle: string }[] = [
  { clave: 'recordatorio', titulo: 'Recordatorio', detalle: 'Se manda el día anterior para confirmar la asistencia.' },
  { clave: 'oferta', titulo: 'Oferta de hueco', detalle: 'Se manda a la lista de espera cuando se cancela un turno.' },
  { clave: 'confirmacion', titulo: 'Confirmación', detalle: 'Se manda al reservar o reprogramar.' },
];

export const MARCAS = ['{cliente}', '{servicio}', '{profesional}', '{cuando}', '{negocio}'] as const;

export type DatosMensaje = { cliente: string; servicio: string; profesional: string; inicio: string; negocio: string };

/** Reemplaza las marcas de la plantilla (el cliente va solo por su primer nombre). */
export function armarMensaje(plantilla: string, d: DatosMensaje): string {
  const valores: Record<string, string> = {
    cliente: d.cliente.trim().split(/\s+/)[0] || d.cliente,
    servicio: d.servicio.toLowerCase(),
    profesional: d.profesional,
    cuando: textoCuando(d.inicio),
    negocio: d.negocio || 'nuestro local',
  };
  return plantilla.replace(/\{(cliente|servicio|profesional|cuando|negocio)\}/g, (_, k: string) => valores[k]);
}

/** La plantilla tiene que decir cuándo y qué servicio (HU-03: «fecha, hora y servicio»). */
export function validarPlantilla(texto: string): string | undefined {
  const t = texto.trim();
  if (t.length < 10) return 'Escribe el mensaje (al menos 10 letras)';
  if (t.length > 500) return 'Máximo 500 caracteres';
  if (!t.includes('{cuando}') || !t.includes('{servicio}')) return 'Incluye {cuando} y {servicio} para que el cliente sepa qué y cuándo';
  return undefined;
}

/** Teléfono para WhatsApp: solo dígitos; 8 dígitos de Bolivia → con 591 delante. */
export function telefonoWhatsApp(telefono: string | null | undefined): string | null {
  const digitos = (telefono ?? '').replace(/\D/g, '');
  if (digitos.length === 8) return `591${digitos}`;
  if (digitos.length >= 10 && digitos.length <= 15) return digitos;
  return null;
}

export function enlaceWhatsApp(telefono: string | null | undefined, texto: string): string | null {
  const numero = telefonoWhatsApp(telefono);
  return numero ? `https://wa.me/${numero}?text=${encodeURIComponent(texto)}` : null;
}
