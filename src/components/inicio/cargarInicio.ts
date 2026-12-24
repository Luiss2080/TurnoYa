import type { SQLiteDatabase } from 'expo-sqlite';

import { contarNoLeidos, destinatarios, sincronizarAvisos } from '../../db/avisos';
import { datosNegocio } from '../../db/ajustes';
import { pagosDelDia, movimientosDelDia } from '../../db/caja';
import { listarEspera } from '../../db/espera';
import { idsFavoritos } from '../../db/favoritos';
import { listarProfesionales } from '../../db/catalogo';
import { listarTurnos } from '../../db/turnos';
import { sumarDias } from '../../lib/fechas';
import { resumenCaja } from '../../lib/pagos';
import { preferenciasActuales } from '../../lib/preferencias';
import { estaAbierto } from '../../lib/turnos';
import type { Sesion } from '../../lib/sesion';

/** Todo lo que muestra el inicio, en una sola carga. */
export async function cargarInicio(db: SQLiteDatabase, hoy: string, sesion: Sesion | null) {
  const cliente = sesion?.rol === 'cliente' ? sesion.clienteId ?? -1 : null;
  if (sesion && preferenciasActuales().avisosApp) await sincronizarAvisos(db, hoy).catch(() => undefined);
  const manana = sumarDias(hoy, 1);
  const [negocio, turnosHoy, turnosManana, espera, pagos, movimientos, noLeidos, profesionales, favoritos, proximos] = await Promise.all([
    datosNegocio(db),
    listarTurnos(db, { desde: hoy, hasta: hoy, clienteId: cliente }),
    listarTurnos(db, { desde: manana, hasta: manana, clienteId: cliente }),
    cliente === null ? listarEspera(db, true) : Promise.resolve([]),
    cliente === null ? pagosDelDia(db, hoy) : Promise.resolve([]),
    cliente === null ? movimientosDelDia(db, hoy) : Promise.resolve([]),
    sesion ? contarNoLeidos(db, destinatarios(sesion)) : Promise.resolve(0),
    listarProfesionales(db, true),
    sesion ? idsFavoritos(db, sesion.cuentaId) : Promise.resolve(new Set<number>()),
    cliente !== null ? listarTurnos(db, { desde: hoy, hasta: sumarDias(hoy, 90), clienteId: cliente, estados: ['pendiente', 'confirmado'] }) : Promise.resolve([]),
  ]);
  const propios = sesion?.rol === 'profesional' && sesion.profesionalId ? turnosHoy.filter((t) => t.profesional_id === sesion.profesionalId) : turnosHoy;
  return {
    negocio,
    turnosHoy: propios,
    abiertosHoy: propios.filter((t) => estaAbierto(t.estado)),
    porRecordar: turnosManana.filter((t) => estaAbierto(t.estado) && !t.recordado),
    huecos: turnosManana.filter((t) => t.estado === 'cancelado').length + turnosHoy.filter((t) => t.estado === 'cancelado').length,
    espera,
    caja: resumenCaja(pagos, movimientos),
    noLeidos,
    profesionales,
    favoritos,
    proximos,
  };
}

export type DatosInicio = Awaited<ReturnType<typeof cargarInicio>>;
