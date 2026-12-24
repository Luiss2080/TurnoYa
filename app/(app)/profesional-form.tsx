import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Pressable, Switch, View } from 'react-native';

import { EditorHorarios, type TramoDia } from '../../src/components/catalogo/EditorHorarios';
import { Aparece, BotonContorno, BotonDegradado, Campo, EncabezadoApp, Hoja, OpcionHoja, Pantalla, Restringido, TituloSeccion, useDialogos } from '../../src/components/ui';
import { borrarProfesional, guardarProfesional, horariosDe, obtenerProfesional } from '../../src/db/catalogo';
import { quitarAccesosDeFicha } from '../../src/db/cuentas';
import { useAvisoCambios } from '../../src/hooks/useAvisoCambios';
import { tramosSeCruzan, validarTramo } from '../../src/lib/agenda';
import { COLORES_PROFESIONAL } from '../../src/lib/catalogo';
import { volver } from '../../src/lib/navegacion';
import { ahoraMomento } from '../../src/lib/turnos';
import { useSesion } from '../../src/lib/sesion';
import { validarProfesional, type Errores, type FormProfesional } from '../../src/lib/validacion';
import { colores, espacios } from '../../src/ui/tokens';

const BASE: TramoDia[] = [1, 2, 3, 4, 5].flatMap((d) => [{ dia: d, desde: '09:00', hasta: '13:00' }, { dia: d, desde: '15:00', hasta: '19:00' }]);

export default function PantallaProfesional() {
  return (
    <Restringido accion="gestionarCatalogo">
      <ProfesionalForm />
    </Restringido>
  );
}

/** Alta y edición del profesional con su color de agenda y horario semanal. */
function ProfesionalForm() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const id = Number(useLocalSearchParams<{ id?: string }>().id) || undefined;
  const [f, setF] = useState<FormProfesional>({ nombre: '', especialidad: '', telefono: '' });
  const [color, setColor] = useState<string>(COLORES_PROFESIONAL[0]);
  const [activo, setActivo] = useState(true);
  const [tramos, setTramos] = useState<TramoDia[]>(BASE);
  const [inicial, setInicial] = useState('');
  const [e, setE] = useState<Errores<FormProfesional> & { horario?: string }>({});
  const [guardando, setGuardando] = useState(false);
  const estado = JSON.stringify([f, color, activo, tramos]);
  const { permitirSalida } = useAvisoCambios(inicial !== '' && estado !== inicial);

  useEffect(() => {
    if (!id) {
      setInicial(JSON.stringify([{ nombre: '', especialidad: '', telefono: '' }, COLORES_PROFESIONAL[0], true, BASE]));
      return;
    }
    (async () => {
      const p = await obtenerProfesional(db, id);
      if (!p) return;
      const h = (await horariosDe(db, id)).map((x) => ({ dia: x.dia_semana, desde: x.desde, hasta: x.hasta }));
      const v: FormProfesional = { nombre: p.nombre, especialidad: p.especialidad ?? '', telefono: p.telefono ?? '' };
      setF(v);
      setColor(p.color);
      setActivo(!!p.activo);
      setTramos(h);
      setInicial(JSON.stringify([v, p.color, !!p.activo, h]));
    })();
  }, [db, id]);
  const cambiar = (k: keyof FormProfesional) => (v: string) => setF((x) => ({ ...x, [k]: v }));

  async function guardar() {
    const errores: Errores<FormProfesional> & { horario?: string } = validarProfesional(f);
    const malo = tramos.map(validarTramo).find(Boolean);
    if (malo) errores.horario = malo;
    else if (tramosSeCruzan(tramos)) errores.horario = 'Hay tramos del mismo día que se pisan';
    setE(errores);
    if (Object.values(errores).some(Boolean)) return;
    setGuardando(true);
    try {
      await guardarProfesional(db, { id, ...f, color, activo: activo ? 1 : 0 }, tramos);
      permitirSalida();
      dialogos.toast('Guardado correctamente.', { tipo: 'exito' });
      volver(router, '/profesionales');
    } catch (err) {
      setGuardando(false);
      dialogos.avisar({ titulo: 'No se pudo guardar', mensaje: err instanceof Error ? err.message : 'Inténtalo de nuevo.', tipo: 'error' });
    }
  }

  async function borrar() {
    if (!id || !(await dialogos.confirmar({ titulo: '¿Quitar al profesional?', mensaje: 'Si tiene historial, queda inactivo para no perderlo.', peligro: true, textoAceptar: 'Quitar' }))) return;
    const r = await borrarProfesional(db, id, ahoraMomento());
    if (r === 'con-turnos') return dialogos.avisar({ titulo: 'Tiene turnos por delante', mensaje: 'Reprograma o cancela sus turnos futuros antes de quitarlo.', tipo: 'aviso' });
    if (sesion) await quitarAccesosDeFicha(sesion.base, 'profesional', id).catch(() => 0);
    permitirSalida();
    dialogos.toast(r === 'borrado' ? 'Profesional quitado' : 'Tenía historial: quedó inactivo');
    volver(router, '/profesionales');
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo={id ? 'Editar profesional' : 'Profesional nuevo'} onAtras={() => volver(router)} />} pie={<BotonDegradado texto="Guardar" icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />}>
      <Aparece>
        <Hoja style={{ gap: espacios.m }}>
          <Campo etiqueta="Nombre" icono="person-outline" placeholder="Nombre y apellido" value={f.nombre} onChangeText={cambiar('nombre')} error={e.nombre} maxLength={50} />
          <Campo etiqueta="Especialidad" icono="ribbon-outline" placeholder="Barbero, estilista, odontóloga…" value={f.especialidad} onChangeText={cambiar('especialidad')} error={e.especialidad} maxLength={50} />
          <Campo etiqueta="Teléfono" icono="call-outline" placeholder="Opcional" keyboardType="phone-pad" value={f.telefono} onChangeText={cambiar('telefono')} error={e.telefono} />
          <TituloSeccion titulo="Color en la agenda" icono="color-palette" />
          <View className="flex-row gap-[10px] flex-wrap">
            {COLORES_PROFESIONAL.map((c) => (
              <Pressable key={c} onPress={() => setColor(c)} accessibilityRole="radio" accessibilityState={{ checked: c === color }} accessibilityLabel={`Color ${c}`} className="w-[44px] h-[44px] rounded-[22px] items-center justify-center" style={{ backgroundColor: c, borderWidth: c === color ? 3 : 0, borderColor: colores.tinta }} />
            ))}
          </View>
          <OpcionHoja icono="eye" texto="Recibe turnos" detalle="Apágalo si está de vacaciones" derecha={<Switch value={activo} onValueChange={setActivo} accessibilityLabel="Recibe turnos" trackColor={{ true: colores.secundario, false: colores.linea }} thumbColor={colores.blanco} />} />
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <Hoja style={{ gap: espacios.s }}>
          <TituloSeccion titulo="Horario de atención" subtitulo="Las horas libres salen de aquí" icono="time" />
          <EditorHorarios tramos={tramos} onCambiar={setTramos} error={e.horario} />
        </Hoja>
      </Aparece>
      {id ? <BotonContorno texto="Quitar profesional" icono="trash-outline" peligro onPress={borrar} /> : null}
    </Pantalla>
  );
}
