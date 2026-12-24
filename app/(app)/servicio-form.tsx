import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Switch } from 'react-native';

import { Aparece, BotonContorno, BotonDegradado, Campo, Chips, EncabezadoApp, FilaCampos, Hoja, OpcionHoja, Pantalla, Restringido, useDialogos } from '../../src/components/ui';
import { borrarServicio, guardarServicio, obtenerServicio } from '../../src/db/catalogo';
import { useAvisoCambios } from '../../src/hooks/useAvisoCambios';
import { CATEGORIAS } from '../../src/lib/catalogo';
import { leerMonto } from '../../src/lib/pagos';
import { volver } from '../../src/lib/navegacion';
import { validarServicio, type Errores, type FormServicio } from '../../src/lib/validacion';
import { colores, espacios } from '../../src/ui/tokens';

const VACIO: FormServicio = { nombre: '', categoria: 'corte', minutos: '30', precio: '', descripcion: '' };

export default function PantallaServicio() {
  return (
    <Restringido accion="gestionarCatalogo">
      <ServicioForm />
    </Restringido>
  );
}

/** Alta y edición de servicios; con turnos se desactiva en lugar de borrarse. */
function ServicioForm() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const id = Number(useLocalSearchParams<{ id?: string }>().id) || undefined;
  const [f, setF] = useState<FormServicio>(VACIO);
  const [inicial, setInicial] = useState(VACIO);
  const [activo, setActivo] = useState(true);
  const [e, setE] = useState<Errores<FormServicio>>({});
  const [guardando, setGuardando] = useState(false);
  const { permitirSalida } = useAvisoCambios(JSON.stringify(f) !== JSON.stringify(inicial));

  useEffect(() => {
    if (!id) return;
    obtenerServicio(db, id).then((s) => {
      if (!s) return;
      const v = { nombre: s.nombre, categoria: s.categoria, minutos: String(s.minutos), precio: String(s.precio), descripcion: s.descripcion ?? '' };
      setF(v);
      setInicial(v);
      setActivo(!!s.activo);
    });
  }, [db, id]);
  const cambiar = (k: keyof FormServicio) => (v: string) => setF((x) => ({ ...x, [k]: v }));

  async function guardar() {
    const errores = validarServicio(f);
    setE(errores);
    if (Object.values(errores).some(Boolean)) return;
    setGuardando(true);
    await guardarServicio(db, { id, nombre: f.nombre, categoria: f.categoria, minutos: Number(f.minutos), precio: leerMonto(f.precio)!, activo: activo ? 1 : 0, descripcion: f.descripcion });
    permitirSalida();
    dialogos.toast('Guardado correctamente.', { tipo: 'exito' });
    volver(router, '/servicios');
  }

  async function borrar() {
    if (!id || !(await dialogos.confirmar({ titulo: '¿Borrar el servicio?', mensaje: 'Si ya tiene turnos, se desactiva para no perder el historial.', peligro: true, textoAceptar: 'Borrar' }))) return;
    const r = await borrarServicio(db, id);
    permitirSalida();
    dialogos.toast(r === 'borrado' ? 'Servicio borrado' : 'Tenía turnos: quedó desactivado');
    volver(router, '/servicios');
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo={id ? 'Editar servicio' : 'Servicio nuevo'} onAtras={() => volver(router)} />} pie={<BotonDegradado texto="Guardar" icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />}>
      <Aparece>
        <Hoja style={{ gap: espacios.m }}>
          <Campo etiqueta="Nombre" icono="cut-outline" placeholder="Corte clásico" value={f.nombre} onChangeText={cambiar('nombre')} error={e.nombre} maxLength={50} />
          <Chips<string> etiqueta="Categoría" valor={f.categoria} onCambiar={cambiar('categoria')} opciones={CATEGORIAS.map((c) => ({ valor: c.valor, texto: c.texto, icono: c.icono as never }))} />
          <FilaCampos>
            <Campo etiqueta="Duración (min)" icono="time-outline" keyboardType="number-pad" value={f.minutos} onChangeText={cambiar('minutos')} error={e.minutos} />
            <Campo etiqueta="Precio (Bs)" icono="cash-outline" keyboardType="decimal-pad" placeholder="50" value={f.precio} onChangeText={cambiar('precio')} error={e.precio} />
          </FilaCampos>
          <Campo etiqueta="Descripción" icono="document-text-outline" placeholder="Qué incluye (opcional)" value={f.descripcion} onChangeText={cambiar('descripcion')} error={e.descripcion} multiline maxLength={200} />
          <OpcionHoja icono="eye" texto="Disponible para reservar" detalle="Apágalo para dejar de ofrecerlo" derecha={<Switch value={activo} onValueChange={setActivo} accessibilityLabel="Disponible para reservar" trackColor={{ true: colores.secundario, false: colores.linea }} thumbColor={colores.blanco} />} />
        </Hoja>
      </Aparece>
      {id ? <BotonContorno texto="Borrar servicio" icono="trash-outline" peligro onPress={borrar} /> : null}
    </Pantalla>
  );
}
