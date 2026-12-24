/** Preguntas frecuentes de la pantalla Ayuda, según quién las lee. */
export type Pregunta = { pregunta: string; respuesta: string; para: 'todos' | 'personal' | 'cliente' };

export const PREGUNTAS: Pregunta[] = [
  { para: 'todos', pregunta: '¿Necesito internet para usar TurnoYa?', respuesta: 'No. Todo se guarda en este teléfono. Solo necesitas conexión para escribir por WhatsApp o compartir la agenda.' },
  { para: 'personal', pregunta: '¿Cómo doy un turno?', respuesta: 'Toca el botón del centro de la barra: eliges servicio, profesional, día y una de las horas libres. La app nunca ofrece una hora que se cruce con otro turno del mismo profesional.' },
  { para: 'personal', pregunta: '¿Dos profesionales pueden atender a la misma hora?', respuesta: 'Sí. El cruce se valida por profesional, no de forma global: cada uno tiene su propia agenda.' },
  { para: 'personal', pregunta: '¿Para qué sirve el anticipo?', respuesta: 'Reduce las ausencias. Lo cargas al reservar y el turno muestra el anticipo y el saldo. Si se cancela, eliges si se devuelve o se retiene.' },
  { para: 'personal', pregunta: '¿Cómo recuerdo los turnos de mañana?', respuesta: 'En Recordatorios ves la lista de mañana. Toca WhatsApp en cada turno: se abre el chat con fecha, hora y servicio. Los cancelados no aparecen.' },
  { para: 'personal', pregunta: '¿Qué hago con un hueco cancelado?', respuesta: 'Al cancelar, la app te muestra a las personas de la lista de espera que encajan. Les escribes y, cuando una acepta, se le reserva el turno y se cierran las otras ofertas.' },
  { para: 'personal', pregunta: '¿Cómo cierro la caja?', respuesta: 'En Caja del día ves lo cobrado por medio de pago. Cuenta el efectivo, escríbelo en Cerrar caja y la app te dice si sobra o falta.' },
  { para: 'personal', pregunta: '¿Cómo guardo una copia de los datos?', respuesta: 'En Ajustes, Respaldo y restauración: exporta un archivo y guárdalo fuera del teléfono. Con ese archivo recuperas todo.' },
  { para: 'cliente', pregunta: '¿Cómo reservo un turno?', respuesta: 'Toca Reservar en el centro de la barra, elige el servicio, el profesional, el día y una hora libre. El local te confirma.' },
  { para: 'cliente', pregunta: '¿Puedo cambiar o cancelar mi turno?', respuesta: 'Sí, desde Mis turnos, hasta 2 horas antes. Si dejaste un anticipo, el local decide si lo devuelve o lo retiene.' },
  { para: 'cliente', pregunta: '¿Me avisan antes del turno?', respuesta: 'Sí. Si das permiso de avisos, el teléfono te recuerda tu turno 2 horas antes. También ves tus avisos en la campana del inicio.' },
  { para: 'todos', pregunta: '¿Puedo marcar profesionales favoritos?', respuesta: 'Sí. En la lista de profesionales toca la estrella. Los favoritos aparecen primero al reservar.' },
  { para: 'todos', pregunta: '¿Cómo cambio el tema o el tamaño del texto?', respuesta: 'En Ajustes, Preferencias: claro, oscuro o el del sistema, tres tamaños de letra y la opción de reducir animaciones.' },
];

export function preguntasPara(rol: string): Pregunta[] {
  const cliente = rol === 'cliente';
  return PREGUNTAS.filter((p) => p.para === 'todos' || (cliente ? p.para === 'cliente' : p.para === 'personal'));
}
