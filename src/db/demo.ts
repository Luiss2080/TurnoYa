import type { SQLiteDatabase } from 'expo-sqlite';

import { finDe } from '../lib/agenda';
import { aFecha, hoyISO, sumarDias } from '../lib/fechas';

/** Base del negocio de demostración con datos (ver docs/CREDENCIALES.md). */
export const BASE_DEMO_CON_DATOS = 'turnoya-demo-estilo-norte.db';
/** Base del negocio de demostración vacío (estados vacíos). */
export const BASE_DEMO_VACIA = 'turnoya-demo-nuevo.db';
/** Ficha del cliente de demostración (`clientes.id`) y del profesional de demostración (`profesionales.id`). */
export const CLIENTE_DEMO = 1;
export const PROFESIONAL_DEMO = 1;

const MARCA = 'demo_sembrado';
const MARCA_RECLAMOS = 'demo_reclamos';

/** Personas inventadas, sin marcas reales. El primer cliente es el de la cuenta «cliente». */
export const CLIENTES_DEMO = [
  { nombre: 'Mateo Saavedra', telefono: '70011223', nota: 'Prefiere la tarde.' },
  { nombre: 'Lucía Fernández', telefono: '71122334', nota: null },
  { nombre: 'Jorge Áñez', telefono: '72233445', nota: 'Corte con tijera, nada de máquina.' },
  { nombre: 'Daniela Roca', telefono: '73344556', nota: null },
  { nombre: 'Sebastián Peña', telefono: '74455667', nota: null },
  { nombre: 'Paola Montaño', telefono: '75566778', nota: 'Alergia a tintes con amoníaco.' },
  { nombre: 'Rodrigo Céspedes', telefono: '76677889', nota: null },
  { nombre: 'Andrea Suárez', telefono: '77788990', nota: null },
  { nombre: 'Gonzalo Ribera', telefono: '78899001', nota: 'Llega siempre 10 minutos antes.' },
  { nombre: 'Natalia Vaca Díez', telefono: '79900112', nota: null },
] as const;

export const SERVICIOS_DEMO = [
  { nombre: 'Corte clásico', categoria: 'corte', minutos: 30, precio: 50, descripcion: 'Corte con máquina y tijera, lavado incluido.' },
  { nombre: 'Corte y barba', categoria: 'barba', minutos: 45, precio: 80, descripcion: 'Corte completo con perfilado de barba y toalla caliente.' },
  { nombre: 'Arreglo de barba', categoria: 'barba', minutos: 20, precio: 35, descripcion: null },
  { nombre: 'Color completo', categoria: 'color', minutos: 90, precio: 220, descripcion: 'Tinte de raíz a puntas con tratamiento.' },
  { nombre: 'Lavado y peinado', categoria: 'corte', minutos: 30, precio: 60, descripcion: null },
  { nombre: 'Manicure', categoria: 'unas', minutos: 45, precio: 70, descripcion: 'Limado, cutícula y esmaltado.' },
  { nombre: 'Limpieza facial', categoria: 'facial', minutos: 60, precio: 150, descripcion: 'Limpieza profunda con mascarilla.' },
] as const;

export const PROFESIONALES_DEMO = [
  { nombre: 'Andrés Vaca', especialidad: 'Barbero', telefono: '70123456', color: '#EC4899' },
  { nombre: 'Camila Rojas', especialidad: 'Estilista y color', telefono: '71234567', color: '#8B5CF6' },
  { nombre: 'Lucas Méndez', especialidad: 'Barbero', telefono: '72345678', color: '#0EA5E9' },
] as const;

/** Tramos por profesional: lunes a viernes mañana y tarde; sábado solo mañana. */
const HORARIOS = [
  { dias: [1, 2, 3, 4, 5], desde: '09:00', hasta: '13:00' },
  { dias: [1, 2, 3, 4, 5], desde: '15:00', hasta: '20:00' },
  { dias: [6], desde: '09:00', hasta: '14:00' },
];

/** Turno de demo: día relativo a hoy, hora, profesional, cliente y servicio (índices). */
type TurnoDemo = { d: number; h: string; p: number; c: number; s: number; e: string; anticipo?: number; pagado?: boolean; motivo?: string; destino?: string; origen?: string; recordado?: boolean };

export const TURNOS_DEMO: TurnoDemo[] = [
  // Hoy
  { d: 0, h: '09:00', p: 0, c: 2, s: 1, e: 'atendido', pagado: true },
  { d: 0, h: '10:00', p: 0, c: 4, s: 0, e: 'atendido', anticipo: 20, pagado: true },
  { d: 0, h: '11:00', p: 0, c: 6, s: 2, e: 'ausente' },
  { d: 0, h: '16:00', p: 0, c: 0, s: 1, e: 'confirmado', anticipo: 30, origen: 'cliente' },
  { d: 0, h: '17:00', p: 0, c: 8, s: 0, e: 'pendiente' },
  { d: 0, h: '09:30', p: 1, c: 5, s: 3, e: 'atendido', anticipo: 80, pagado: true },
  { d: 0, h: '15:30', p: 1, c: 3, s: 5, e: 'confirmado' },
  { d: 0, h: '18:00', p: 1, c: 7, s: 4, e: 'pendiente', origen: 'cliente' },
  { d: 0, h: '10:30', p: 2, c: 9, s: 0, e: 'atendido', pagado: true },
  { d: 0, h: '16:30', p: 2, c: 1, s: 1, e: 'pendiente' },
  // Mañana (lista de recordatorios) y un hueco cancelado con candidatos
  { d: 1, h: '09:30', p: 0, c: 3, s: 0, e: 'confirmado', recordado: true },
  { d: 1, h: '11:00', p: 0, c: 7, s: 1, e: 'cancelado', anticipo: 30, motivo: 'Le surgió un viaje', destino: 'retenido' },
  { d: 1, h: '15:00', p: 0, c: 0, s: 2, e: 'pendiente', origen: 'cliente' },
  { d: 1, h: '10:00', p: 1, c: 1, s: 6, e: 'pendiente', anticipo: 50 },
  { d: 1, h: '16:00', p: 1, c: 9, s: 3, e: 'confirmado', anticipo: 100 },
  { d: 1, h: '17:00', p: 2, c: 4, s: 0, e: 'pendiente' },
  // Próximos días
  { d: 2, h: '10:00', p: 0, c: 5, s: 1, e: 'pendiente' },
  { d: 3, h: '18:00', p: 0, c: 0, s: 0, e: 'confirmado', anticipo: 20, origen: 'cliente' },
  { d: 3, h: '11:30', p: 1, c: 2, s: 4, e: 'pendiente' },
  { d: 4, h: '09:00', p: 2, c: 6, s: 1, e: 'pendiente' },
  { d: 5, h: '15:00', p: 1, c: 8, s: 5, e: 'pendiente', anticipo: 30 },
  { d: 2, h: '17:00', p: 2, c: 3, s: 2, e: 'cancelado', motivo: 'Cambio de planes' },
];

/** Pasado: un turno por día y profesional para que haya historial, estadísticas y caja de días anteriores. */
function turnosPasados(): TurnoDemo[] {
  const lista: TurnoDemo[] = [];
  const estados = ['atendido', 'atendido', 'atendido', 'ausente', 'atendido', 'cancelado', 'atendido'];
  for (let d = -150; d <= -1; d += 2) {
    for (let p = 0; p < 3; p++) {
      const k = Math.abs(d * 3 + p * 7);
      const e = estados[k % estados.length];
      lista.push({ d, h: ['09:00', '10:30', '15:00', '16:30', '18:00'][k % 5], p, c: k % 10, s: [0, 1, 2, 4, 0, 1, 5, 6, 3][k % 9], e, pagado: e === 'atendido', motivo: e === 'cancelado' ? 'Avisó con tiempo' : undefined });
    }
  }
  return lista;
}

const ESPERA_DEMO = [
  { c: 1, s: 1, d: [0, 3], franja: 'manana', nota: 'Puede salir del trabajo antes de las 12.' },
  { c: 4, s: 1, d: [1, 1], franja: 'cualquiera', nota: null },
  { c: 9, s: 1, d: [-1, 4], franja: 'manana', nota: 'Cualquier barbero.' },
  { c: 6, s: 3, d: [2, 10], franja: 'tarde', nota: null },
];

/** Reclamos en los tres estados: 'cliente' es Mateo Saavedra (cuenta cliente) y 'profesional' es Andrés Vaca. */
type ReclamoDemo = { autor: 'cliente' | 'profesional'; categoria: string; asunto: string; detalle: string; estado: 'abierto' | 'revision' | 'resuelto'; respuesta?: string; dias: number };
export const RECLAMOS_DEMO: ReclamoDemo[] = [
  { autor: 'cliente', categoria: 'turnos', asunto: 'Esperé 25 minutos con turno', detalle: 'Tenía turno confirmado a las 16:00 y me atendieron casi media hora después.', estado: 'abierto', dias: -1 },
  { autor: 'cliente', categoria: 'app', asunto: 'No me llegó el recordatorio', detalle: 'El turno del viernes no me apareció en los avisos del teléfono.', estado: 'revision', respuesta: 'Lo estamos revisando. Mientras tanto te escribimos por WhatsApp el día anterior.', dias: -4 },
  { autor: 'cliente', categoria: 'atencion', asunto: '¿Atienden los domingos?', detalle: 'Quería saber si hay turnos los domingos por la mañana.', estado: 'resuelto', respuesta: 'Por ahora no: atendemos de lunes a sábado. Te avisaremos si abrimos los domingos.', dias: -12 },
  { autor: 'profesional', categoria: 'app', asunto: 'Compartir la agenda del día', detalle: 'Sería útil poder mandar mi lista de turnos del día por WhatsApp.', estado: 'resuelto', respuesta: 'Listo: en la agenda está el botón Compartir.', dias: -2 },
];

/**
 * Siembra «Barbería Estilo Norte»: 3 profesionales con horarios, 7 servicios, 10 clientes, turnos
 * de hoy, mañana, próximos días y cinco meses atrás, pagos, caja, lista de espera y ofertas. Solo la primera vez.
 */
export async function sembrarDatosDemo(db: SQLiteDatabase): Promise<void> {
  if (await db.getFirstAsync('SELECT valor FROM ajustes WHERE clave = ?', MARCA)) return;
  const hoy = hoyISO();
  const dia = (d: number) => sumarDias(hoy, d);
  const iso = (d: number, hora = '12:00') => {
    const f = aFecha(dia(d));
    const [h, m] = hora.split(':').map(Number);
    f.setHours(h, m, 0, 0);
    return f.toISOString();
  };
  await db.withTransactionAsync(async () => {
    const clientes: number[] = [];
    for (const [i, c] of CLIENTES_DEMO.entries()) {
      clientes.push((await db.runAsync('INSERT INTO clientes (nombre, telefono, nota, creado) VALUES (?, ?, ?, ?)', c.nombre, c.telefono, c.nota, iso(-160 + i * 9))).lastInsertRowId);
    }
    const servicios: number[] = [];
    for (const s of SERVICIOS_DEMO) {
      servicios.push((await db.runAsync('INSERT INTO servicios (nombre, categoria, minutos, precio, activo, descripcion) VALUES (?, ?, ?, ?, 1, ?)', s.nombre, s.categoria, s.minutos, s.precio, s.descripcion)).lastInsertRowId);
    }
    const profesionales: number[] = [];
    for (const p of PROFESIONALES_DEMO) {
      const id = (await db.runAsync('INSERT INTO profesionales (nombre, especialidad, telefono, color, activo, creado) VALUES (?, ?, ?, ?, 1, ?)', p.nombre, p.especialidad, p.telefono, p.color, iso(-200))).lastInsertRowId;
      profesionales.push(id);
      for (const h of HORARIOS) for (const d of h.dias) await db.runAsync('INSERT INTO horarios (profesional_id, dia_semana, desde, hasta) VALUES (?, ?, ?, ?)', id, d, h.desde, h.hasta);
    }
    const ids: number[] = [];
    for (const t of [...turnosPasados(), ...TURNOS_DEMO]) {
      const s = SERVICIOS_DEMO[t.s];
      const fecha = dia(t.d);
      const creado = iso(Math.min(t.d - 2, -1));
      const r = await db.runAsync(
        `INSERT INTO turnos (cliente_id, servicio_id, profesional_id, inicio, fin, estado, precio, motivo_cancelacion, destino_anticipo, recordado, origen, creado, actualizado)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        clientes[t.c], servicios[t.s], profesionales[t.p], `${fecha} ${t.h}`, finDe(fecha, t.h, s.minutos), t.e, s.precio,
        t.motivo ?? null, t.destino ?? null, t.recordado ? iso(0, '08:30') : null, t.origen ?? 'negocio', creado, creado,
      );
      ids.push(r.lastInsertRowId);
      const medio = ['efectivo', 'qr', 'efectivo', 'transferencia'][(t.c + t.p) % 4];
      if (t.anticipo) await db.runAsync("INSERT INTO pagos (turno_id, tipo, monto, medio, fecha) VALUES (?, 'anticipo', ?, 'qr', ?)", r.lastInsertRowId, t.anticipo, iso(Math.min(t.d - 1, 0), '08:00'));
      if (t.pagado) await db.runAsync("INSERT INTO pagos (turno_id, tipo, monto, medio, fecha) VALUES (?, 'saldo', ?, ?, ?)", r.lastInsertRowId, s.precio - (t.anticipo ?? 0), medio, iso(t.d, t.h));
      await db.runAsync("INSERT INTO actividad (turno_id, cliente_id, accion, detalle, por, fecha) VALUES (?, ?, 'reserva', ?, ?, ?)", r.lastInsertRowId, clientes[t.c], `Reservó para el ${fecha} a las ${t.h}`, t.origen === 'cliente' ? CLIENTES_DEMO[t.c].nombre : 'Valeria Justiniano', creado);
      if (t.e === 'cancelado') await db.runAsync("INSERT INTO actividad (turno_id, cliente_id, accion, detalle, por, fecha) VALUES (?, ?, 'cancelacion', ?, ?, ?)", r.lastInsertRowId, clientes[t.c], t.motivo ?? 'Sin motivo', 'Valeria Justiniano', iso(Math.min(t.d, 0), '09:00'));
      if (t.e === 'atendido' || t.e === 'ausente') await db.runAsync('INSERT INTO actividad (turno_id, cliente_id, accion, detalle, por, fecha) VALUES (?, ?, ?, ?, ?, ?)', r.lastInsertRowId, clientes[t.c], t.e, `Turno del ${fecha} ${t.h}`, PROFESIONALES_DEMO[t.p].nombre, iso(t.d, t.h));
    }
    const esperas: number[] = [];
    for (const [i, e] of ESPERA_DEMO.entries()) {
      esperas.push((await db.runAsync("INSERT INTO espera (cliente_id, servicio_id, profesional_id, desde, hasta, franja, estado, nota, creado) VALUES (?, ?, NULL, ?, ?, ?, 'esperando', ?, ?)", clientes[e.c], servicios[e.s], dia(e.d[0]), dia(e.d[1]), e.franja, e.nota, iso(-5 + i, '10:00'))).lastInsertRowId);
    }
    // El hueco cancelado de mañana a las 11:00 ya tiene una oferta enviada al primero de la lista.
    const hueco = ids[ids.length - TURNOS_DEMO.length + 11];
    await db.runAsync("INSERT INTO ofertas (espera_id, turno_id, estado, creado) VALUES (?, ?, 'enviada', ?)", esperas[0], hueco, iso(0, '09:10'));
    await db.runAsync("UPDATE espera SET estado = 'ofertado' WHERE id = ?", esperas[0]);
    await db.runAsync("INSERT INTO movimientos_caja (fecha, tipo, concepto, monto, medio, creado) VALUES (?, 'egreso', 'Compra de navajas y talco', 45, 'efectivo', ?)", hoy, iso(0, '08:45'));
    await db.runAsync("INSERT INTO movimientos_caja (fecha, tipo, concepto, monto, medio, creado) VALUES (?, 'ingreso', 'Venta de cera para peinar', 40, 'qr', ?)", hoy, iso(0, '11:20'));
    await db.runAsync('INSERT INTO cierres_caja (fecha, esperado, contado, nota, cerrado, por) VALUES (?, 180, 180, NULL, ?, ?)', dia(-1), iso(-1, '20:30'), 'Valeria Justiniano');
    const ajustes: [string, string][] = [
      ['negocio_nombre', 'Barbería Estilo Norte'],
      ['negocio_rubro', 'barberia'],
      ['negocio_telefono', '33445566'],
      ['negocio_direccion', 'Av. Banzer 1520, Santa Cruz'],
      ['negocio_anticipo', '30'],
      [MARCA, hoy],
    ];
    for (const [c, v] of ajustes) await db.runAsync('INSERT OR REPLACE INTO ajustes (clave, valor) VALUES (?, ?)', c, v);
  });
}

/** Siembra los reclamos de demostración (una sola vez). Sin los id de las cuentas demo no hace nada. */
export async function sembrarReclamosDemo(db: SQLiteDatabase, cuentas: { cliente: number | null; profesional: number | null }): Promise<void> {
  if (cuentas.cliente === null || cuentas.profesional === null) return;
  if (await db.getFirstAsync('SELECT valor FROM ajustes WHERE clave = ?', MARCA_RECLAMOS)) return;
  const ahora = Date.now();
  await db.withTransactionAsync(async () => {
    for (const r of RECLAMOS_DEMO) {
      const creado = new Date(ahora + r.dias * 86_400_000).toISOString();
      const actualizado = r.estado === 'abierto' ? creado : new Date(ahora + (r.dias + 1) * 86_400_000).toISOString();
      const cliente = r.autor === 'cliente';
      await db.runAsync(
        'INSERT INTO reclamos (cuenta_id, autor, cliente_id, categoria, asunto, detalle, estado, respuesta, creado, actualizado) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        cliente ? cuentas.cliente : cuentas.profesional, cliente ? CLIENTES_DEMO[0].nombre : PROFESIONALES_DEMO[0].nombre, cliente ? CLIENTE_DEMO : null,
        r.categoria, r.asunto, r.detalle, r.estado, r.respuesta ?? null, creado, actualizado,
      );
    }
    await db.runAsync('INSERT OR REPLACE INTO ajustes (clave, valor) VALUES (?, ?)', MARCA_RECLAMOS, hoyISO());
  });
}
