import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';

import { ElegirProfesional } from '../../../src/components/reserva';
import { SelectorHoras, SelectorSemana } from '../../../src/components/turnos';
import { Aparece, Aviso, BotonDegradado, EncabezadoApp, EsqueletoLista, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../../src/components/ui';
import { Text } from '../../../src/components/ui/Texto';
import { listarProfesionales, todosLosHorarios } from '../../../src/db/catalogo';
import { obtenerTurno, reprogramarTurno } from '../../../src/db/turnos';
import { useDatos } from '../../../src/hooks/useDatos';
import { useHorasLibres } from '../../../src/hooks/useHorasLibres';
import { diaDeFecha } from '../../../src/lib/agenda';
import { hoyISO, inicioSemana } from '../../../src/lib/fechas';
import { volver } from '../../../src/lib/navegacion';
import { textoCuando } from '../../../src/lib/turnos';
import { useSesion } from '../../../src/lib/sesion';
import { vacios } from '../../../src/ui/imagenes';
import { espacios } from '../../../src/ui/tokens';

/** Reprogramar: otro día, hora o profesional, validando el cruce de nuevo (RP-01). */
export default function Reprogramar() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const hoy = hoyISO();
  const [fecha, setFecha] = useState(hoy);
  const [lunes, setLunes] = useState(inicioSemana(hoy));
  const [hora, setHora] = useState('');
  const [prof, setProf] = useState<number | null>(null);
  const [guardando, setGuardando] = useState(false);
  const { datos } = useDatos(async () => {
    const [t, profesionales, horarios] = await Promise.all([obtenerTurno(db, id), listarProfesionales(db, true), todosLosHorarios(db)]);
    if (t && prof === null) setProf(t.profesional_id);
    return { t, profesionales, horarios };
  }, [db, id]);
  const t = datos?.t;
  const { horas, sinAtencion } = useHorasLibres(prof, fecha, t?.minutos ?? null, id);

  async function guardar() {
    if (!hora || !prof) return dialogos.toast('Elige una hora libre', { tipo: 'error' });
    setGuardando(true);
    try {
      await reprogramarTurno(db, id, { fecha, hora, profesionalId: prof }, sesion?.nombre ?? 'TurnoYa');
      dialogos.toast('Turno reprogramado', { tipo: 'exito' });
      volver(router);
    } catch (e) {
      setGuardando(false);
      dialogos.avisar({ titulo: 'No se pudo reprogramar', mensaje: e instanceof Error ? e.message : 'Inténtalo de nuevo.', tipo: 'error' });
    }
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Reprogramar" subtitulo={t ? `Ahora: ${textoCuando(t.inicio)}` : undefined} onAtras={() => volver(router)} />} pie={t ? <BotonDegradado texto={hora ? `Mover al ${fecha.slice(8)}/${fecha.slice(5, 7)} a las ${hora}` : 'Elige la nueva hora'} icono="swap-horizontal" onPress={guardar} cargando={guardando} deshabilitado={!hora} /> : undefined}>
      {!datos ? (
        <EsqueletoLista />
      ) : !t ? (
        <Aviso imagen={vacios.busqueda} titulo="Turno no encontrado" mensaje="Puede que se haya borrado." />
      ) : (
        <>
          <Aparece>
            <Hoja style={{ gap: espacios.m }}>
              <TituloSeccion titulo="Profesional" subtitulo={t.servicio} icono="person" />
              <ElegirProfesional profesionales={datos.profesionales} valor={prof} onCambiar={(p) => { setProf(p); setHora(''); }} />
            </Hoja>
          </Aparece>
          <Aparece indice={1}>
            <Hoja style={{ gap: espacios.m }}>
              <TituloSeccion titulo="Nuevo día y hora" icono="time" />
              <SelectorSemana lunes={lunes} dia={fecha} hoy={hoy} onDia={(f) => { setFecha(f); setHora(''); }} onSemana={setLunes} deshabilitado={(f) => f < hoy || !datos.horarios.some((h) => h.profesional_id === prof && h.dia_semana === diaDeFecha(f))} />
              {horas === null ? (
                <Text className="text-[13.5px] text-gris dark:text-noche-gris">Buscando horas libres…</Text>
              ) : horas.length === 0 ? (
                <Aviso plano imagen={vacios.espera} titulo={sinAtencion ? 'No atiende ese día' : 'Día completo'} mensaje="Prueba otro día." />
              ) : (
                <SelectorHoras horas={horas} valor={hora} onCambiar={setHora} />
              )}
            </Hoja>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
