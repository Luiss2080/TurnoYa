import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { MisTurnos } from '../../../src/components/turnos/MisTurnos';
import { AgendaDia, AgendaSemana, SelectorSemana } from '../../../src/components/turnos';
import { Aparece, Aviso, BotonRedondo, Chips, EncabezadoApp, EsqueletoLista, Hoja, Pantalla, useDialogos } from '../../../src/components/ui';
import { datosNegocio } from '../../../src/db/ajustes';
import { listarProfesionales, todosLosHorarios, tramosDelDia } from '../../../src/db/catalogo';
import { listarTurnos } from '../../../src/db/turnos';
import { useDatos } from '../../../src/hooks/useDatos';
import { diaDeFecha } from '../../../src/lib/agenda';
import { textoAgenda } from '../../../src/lib/agendaTexto';
import { compartirTexto } from '../../../src/lib/compartir';
import { fechaConDia, hoyISO, inicioSemana, sumarDias } from '../../../src/lib/fechas';
import { usePreferencias } from '../../../src/lib/preferencias';
import { useSesion } from '../../../src/lib/sesion';
import { vacios } from '../../../src/ui/imagenes';
import { espacios } from '../../../src/ui/tokens';

type Vista = 'dia' | 'semana';

export default function Agenda() {
  const sesion = useSesion();
  if (sesion?.rol === 'cliente') return <MisTurnos />;
  return <AgendaPersonal />;
}

function AgendaPersonal() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const prefs = usePreferencias();
  const hoy = hoyISO();
  const [vista, setVista] = useState<Vista>(prefs.vistaAgenda);
  const [lunes, setLunes] = useState(inicioSemana(hoy));
  const [dia, setDia] = useState(hoy);
  const [prof, setProf] = useState<string>(sesion?.rol === 'profesional' && sesion.profesionalId ? String(sesion.profesionalId) : 'todos');
  const domingo = sumarDias(lunes, 6);

  const { datos, error, recargar } = useDatos(async () => {
    const [turnos, profesionales, horarios, negocio] = await Promise.all([
      listarTurnos(db, { desde: lunes, hasta: domingo }),
      listarProfesionales(db),
      todosLosHorarios(db),
      datosNegocio(db),
    ]);
    return { turnos, profesionales, horarios, negocio };
  }, [db, lunes, domingo]);

  const filtrados = (datos?.turnos ?? []).filter((t) => prof === 'todos' || String(t.profesional_id) === prof);
  const delDia = filtrados.filter((t) => t.inicio.startsWith(dia));
  const marcas = new Map<string, number>();
  for (const t of filtrados) if (t.estado !== 'cancelado') marcas.set(t.inicio.slice(0, 10), (marcas.get(t.inicio.slice(0, 10)) ?? 0) + 1);
  const visibles = (datos?.profesionales ?? []).filter((p) => prof === 'todos' || String(p.id) === prof);

  async function compartir() {
    const r = await compartirTexto(textoAgenda(datos?.negocio.nombre ?? 'TurnoYa', dia, delDia), 'Agenda del día');
    if (r === 'copiado') dialogos.toast('Agenda copiada al portapapeles', { tipo: 'exito' });
  }

  return (
    <Pantalla
      conBarraInferior
      encabezado={
        <EncabezadoApp
          titulo="Agenda"
          subtitulo={vista === 'dia' ? fechaConDia(dia).replace(/^./, (c) => c.toUpperCase()) : 'Vista de la semana'}
          acciones={
            <>
              <BotonRedondo icono="share-social-outline" etiqueta="Compartir la agenda del día" onPress={compartir} />
              <BotonRedondo icono="logo-whatsapp" etiqueta="Recordatorios de mañana" onPress={() => router.push('/recordatorios')} />
            </>
          }
        />
      }
    >
      <Aparece>
        <Hoja style={{ gap: espacios.m }}>
          <Chips<Vista>
            etiqueta="Vista"
            valor={vista}
            onCambiar={setVista}
            opciones={[
              { valor: 'dia', texto: 'Día', icono: 'today' },
              { valor: 'semana', texto: 'Semana', icono: 'calendar' },
            ]}
          />
          <SelectorSemana lunes={lunes} dia={dia} hoy={hoy} onDia={(f) => { setDia(f); setVista('dia'); }} onSemana={(l) => { setLunes(l); setDia(l === inicioSemana(hoy) ? hoy : l); }} marcas={marcas} />
          {datos && datos.profesionales.length > 1 ? (
            <View>
              <Chips<string>
                etiqueta="Profesional"
                valor={prof}
                onCambiar={setProf}
                opciones={[{ valor: 'todos', texto: 'Todos', icono: 'people' }, ...datos.profesionales.filter((p) => p.activo).map((p) => ({ valor: String(p.id), texto: p.nombre.split(' ')[0], icono: 'person' as const }))]}
              />
            </View>
          ) : null}
        </Hoja>
      </Aparece>

      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <EsqueletoLista />
      ) : datos.profesionales.length === 0 ? (
        <Aviso imagen={vacios.profesionales} titulo="Falta tu equipo" mensaje="Carga a los profesionales con sus horarios para armar la agenda." accion="Agregar profesional" onAccion={() => router.push('/profesional-form')} />
      ) : vista === 'dia' ? (
        <AgendaDia turnos={delDia} profesionales={visibles} tramos={(p) => tramosDelDia(datos.horarios, p, diaDeFecha(dia))} onNuevo={() => router.push({ pathname: '/turno-nuevo', params: { fecha: dia } })} />
      ) : (
        <AgendaSemana lunes={lunes} hoy={hoy} turnos={filtrados} onDia={(f) => { setDia(f); setVista('dia'); }} />
      )}
    </Pantalla>
  );
}
