import * as Notifications from 'expo-notifications';
import type { SQLiteDatabase } from 'expo-sqlite';
import { Platform } from 'react-native';

import { aFecha, hoyISO, sumarDias } from './fechas';
import { cantidad } from './format';

/** Recordatorios locales de turnos (HU-03). En el navegador no hay avisos: todo sigue en «Recordatorios». */
const HAY_AVISOS = Platform.OS !== 'web';
const CANAL = 'turnos';

if (HAY_AVISOS) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
}

export type EstadoPermiso = 'concedido' | 'denegado' | 'pendiente' | 'no-disponible';

export async function estadoPermiso(): Promise<EstadoPermiso> {
  if (!HAY_AVISOS) return 'no-disponible';
  try {
    const p = await Notifications.getPermissionsAsync();
    if (p.granted) return 'concedido';
    return p.canAskAgain ? 'pendiente' : 'denegado';
  } catch {
    return 'no-disponible';
  }
}

export async function pedirPermiso(): Promise<EstadoPermiso> {
  if (!HAY_AVISOS) return 'no-disponible';
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CANAL, {
        name: 'Recordatorios de turnos',
        // eslint-disable-next-line import/namespace -- el enum sí se exporta (export *), el linter no lo resuelve
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }
    const p = await Notifications.requestPermissionsAsync();
    return p.granted ? 'concedido' : p.canAskAgain ? 'pendiente' : 'denegado';
  } catch {
    return 'no-disponible';
  }
}

/** Horas antes del turno en que le llega el aviso al cliente. */
export const HORAS_ANTES_AVISO = 2;
/** Hora del aviso al personal con el resumen del día siguiente. */
export const HORA_RESUMEN = 19;

type Destino = { rol: string; clienteId: number | null };

/**
 * Cancela y vuelve a programar los avisos de los próximos 7 días. El cliente recibe uno por cada
 * turno suyo; el personal, un resumen la noche anterior. RP-03: los turnos cancelados nunca se avisan.
 * Sin permiso o con avisos apagados solo cancela.
 */
export async function reprogramarAvisos(db: SQLiteDatabase, activos: boolean, destino: Destino): Promise<number> {
  if (!HAY_AVISOS) return 0;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!activos || (await estadoPermiso()) !== 'concedido') return 0;
    const hoy = hoyISO();
    const cliente = destino.rol === 'cliente' ? destino.clienteId ?? -1 : null;
    const filas = await db.getAllAsync<{ id: number; inicio: string; servicio: string; profesional: string }>(
      `SELECT t.id, t.inicio, s.nombre AS servicio, COALESCE(p.nombre, '') AS profesional FROM turnos t
       JOIN servicios s ON s.id = t.servicio_id LEFT JOIN profesionales p ON p.id = t.profesional_id
       WHERE t.estado IN ('pendiente', 'confirmado') AND t.inicio > ? AND t.inicio <= ? AND (? IS NULL OR t.cliente_id = ?)`,
      `${hoy} 00:00`, `${sumarDias(hoy, 7)} 23:59`, cliente, cliente,
    );
    let total = 0;
    if (cliente !== null) {
      for (const f of filas) {
        const cuando = aFecha(f.inicio.slice(0, 10));
        const [h, m] = f.inicio.slice(11, 16).split(':').map(Number);
        cuando.setHours(h - HORAS_ANTES_AVISO, m, 0, 0);
        if (cuando.getTime() <= Date.now()) continue;
        await Notifications.scheduleNotificationAsync({
          content: { title: `Tu turno es a las ${f.inicio.slice(11, 16)}`, body: `${f.servicio} con ${f.profesional}.`, data: { turno: f.id } },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: cuando, channelId: CANAL },
        });
        total++;
      }
      return total;
    }
    const porDia = new Map<string, number>();
    for (const f of filas) porDia.set(f.inicio.slice(0, 10), (porDia.get(f.inicio.slice(0, 10)) ?? 0) + 1);
    for (const [dia, n] of porDia) {
      const cuando = aFecha(sumarDias(dia, -1));
      cuando.setHours(HORA_RESUMEN, 0, 0, 0);
      if (cuando.getTime() <= Date.now()) continue;
      await Notifications.scheduleNotificationAsync({
        content: { title: `Mañana hay ${cantidad(n, 'turno')}`, body: 'Abre Recordatorios y escríbeles por WhatsApp para confirmar.', data: { dia } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: cuando, channelId: CANAL },
      });
      total++;
    }
    return total;
  } catch {
    return 0; // los avisos nunca deben romper la app (p. ej. Expo Go sin soporte)
  }
}
