import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

import { horariosDe } from '../db/catalogo';
import { ocupadosDelDia } from '../db/turnos';
import { diaDeFecha, horasDisponibles } from '../lib/agenda';
import { hoyISO } from '../lib/fechas';
import { ahoraMomento } from '../lib/turnos';

/** Horas libres del profesional en el día para un servicio de `minutos` (null mientras calcula). */
export function useHorasLibres(profesionalId: number | null, fecha: string, minutos: number | null, ignorarId?: number) {
  const db = useSQLiteContext();
  const clave = `${profesionalId}|${fecha}|${minutos}|${ignorarId ?? ''}`;
  // El resultado se guarda con la clave de lo que se pidió: si la clave cambió, todavía está calculando.
  const [res, setRes] = useState<{ clave: string; horas: string[]; sinAtencion: boolean } | null>(null);
  useEffect(() => {
    if (!profesionalId || !minutos) return;
    let vivo = true;
    (async () => {
      const horarios = await horariosDe(db, profesionalId);
      const tramos = horarios.filter((h) => h.dia_semana === diaDeFecha(fecha)).map((h) => ({ desde: h.desde, hasta: h.hasta }));
      const ocupados = await ocupadosDelDia(db, profesionalId, fecha);
      const ahora = fecha === hoyISO() ? ahoraMomento() : undefined;
      if (vivo) setRes({ clave, sinAtencion: tramos.length === 0, horas: horasDisponibles(fecha, minutos, tramos, ocupados, profesionalId, { ahora, ignorarId }) });
    })().catch(() => vivo && setRes({ clave, horas: [], sinAtencion: false }));
    return () => {
      vivo = false;
    };
  }, [db, profesionalId, fecha, minutos, ignorarId, clave]);
  if (!profesionalId || !minutos) return { horas: [] as string[], sinAtencion: false };
  return res?.clave === clave ? { horas: res.horas, sinAtencion: res.sinAtencion } : { horas: null, sinAtencion: false };
}
