import type { Franja, EstadoEspera, EstadoOferta } from '../lib/espera';
import type { EstadoTurno } from '../lib/turnos';

export interface Cliente {
  id: number;
  nombre: string;
  telefono: string | null;
  nota: string | null;
  creado: string;
}

/** Cliente de una lista, con su cantidad de turnos y el último. */
export interface ClienteLista extends Cliente {
  turnos: number;
  ultimo: string | null;
  ausencias: number;
}

export interface Servicio {
  id: number;
  nombre: string;
  categoria: string;
  minutos: number;
  precio: number;
  activo: number;
  descripcion: string | null;
}

export interface Profesional {
  id: number;
  nombre: string;
  especialidad: string | null;
  telefono: string | null;
  color: string;
  activo: number;
}

export interface Horario {
  id: number;
  profesional_id: number;
  dia_semana: number;
  desde: string;
  hasta: string;
}

/** Turno con los nombres que se muestran en la agenda y el detalle. */
export interface Turno {
  id: number;
  cliente_id: number;
  servicio_id: number;
  profesional_id: number | null;
  inicio: string;
  fin: string;
  estado: EstadoTurno;
  precio: number;
  nota: string | null;
  motivo_cancelacion: string | null;
  destino_anticipo: string | null;
  recordado: string | null;
  origen: string;
  creado: string;
  actualizado: string;
  cliente: string;
  telefono: string | null;
  servicio: string;
  categoria: string;
  minutos: number;
  profesional: string;
  color: string;
  /** Pagado neto (anticipos + cobros − devoluciones). */
  pagado: number;
  anticipo: number;
}

export interface PagoFila {
  id: number;
  turno_id: number;
  tipo: 'anticipo' | 'saldo' | 'devolucion';
  monto: number;
  medio: string;
  fecha: string;
}

export interface EsperaFila {
  id: number;
  cliente_id: number;
  servicio_id: number;
  profesional_id: number | null;
  desde: string;
  hasta: string;
  franja: Franja;
  estado: EstadoEspera;
  nota: string | null;
  creado: string;
  cliente: string;
  telefono: string | null;
  servicio: string;
  profesional: string | null;
}

export interface OfertaFila {
  id: number;
  espera_id: number;
  turno_id: number;
  estado: EstadoOferta;
  creado: string;
  cliente: string;
  telefono: string | null;
  cliente_id: number;
}
