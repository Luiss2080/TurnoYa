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
  const [horas, setHoras] = useState<string[] | null>(null);
  const [sinAtencion, setSinAtencion] = useState(false);
  useEffect(() => {
    let vivo = true;
    if (!profesionalId || !minutos) {
      setHoras([]);
      return;
    }
    setHoras(null);
    (async () => {
      const horarios = await horariosDe(db, profesionalId);
      const tramos = horarios.filter((h) => h.dia_semana === diaDeFecha(fecha)).map((h) => ({ desde: h.desde, hasta: h.hasta }));
      const ocupados = await ocupadosDelDia(db, profesionalId, fecha);
      const ahora = fecha === hoyISO() ? ahoraMomento() : undefined;
      if (vivo) {
        setSinAtencion(tramos.length === 0);
        setHoras(horasDisponibles(fecha, minutos, tramos, ocupados, profesionalId, { ahora, ignorarId }));
      }
    })().catch(() => vivo && setHoras([]));
    return () => {
      vivo = false;
    };
  }, [db, profesionalId, fecha, minutos, ignorarId]);
  return { horas, sinAtencion };
}
