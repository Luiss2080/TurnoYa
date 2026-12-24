import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

import { Aparece, BotonDegradado, Campo, EncabezadoApp, Hoja, Pantalla, useDialogos } from '../../src/components/ui';
import { clienteConTelefono, guardarCliente, obtenerCliente } from '../../src/db/catalogo';
import { useAvisoCambios } from '../../src/hooks/useAvisoCambios';
import { volver } from '../../src/lib/navegacion';
import { validarCliente, type Errores, type FormCliente } from '../../src/lib/validacion';
import { espacios } from '../../src/ui/tokens';

const VACIO: FormCliente = { nombre: '', telefono: '', nota: '' };

/** Alta y edición del cliente (F1-T4), con aviso de teléfono repetido. */
export default function ClienteForm() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const id = Number(useLocalSearchParams<{ id?: string }>().id) || undefined;
  const [f, setF] = useState<FormCliente>(VACIO);
  const [inicial, setInicial] = useState<FormCliente>(VACIO);
  const [e, setE] = useState<Errores<FormCliente>>({});
  const [guardando, setGuardando] = useState(false);
  const { permitirSalida } = useAvisoCambios(JSON.stringify(f) !== JSON.stringify(inicial));

  useEffect(() => {
    if (!id) return;
    obtenerCliente(db, id).then((c) => {
      if (!c) return;
      const v = { nombre: c.nombre, telefono: c.telefono ?? '', nota: c.nota ?? '' };
      setF(v);
      setInicial(v);
    });
  }, [db, id]);

  const cambiar = (k: keyof FormCliente) => (v: string) => setF((x) => ({ ...x, [k]: v }));

  async function guardar() {
    const errores = validarCliente(f);
    setE(errores);
    if (Object.values(errores).some(Boolean)) return;
    const repetido = await clienteConTelefono(db, f.telefono, id);
    if (repetido && !(await dialogos.confirmar({ titulo: 'Teléfono repetido', mensaje: `${repetido.nombre} ya tiene ese teléfono. ¿Guardar igual?`, tipo: 'aviso', textoAceptar: 'Guardar igual' }))) return;
    setGuardando(true);
    try {
      const nuevo = await guardarCliente(db, { id, ...f });
      permitirSalida();
      dialogos.toast('Guardado correctamente.', { tipo: 'exito' });
      if (id) volver(router);
      else router.replace({ pathname: '/cliente/[id]', params: { id: nuevo } });
    } catch {
      setGuardando(false);
      dialogos.avisar({ titulo: 'No se pudo guardar', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    }
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo={id ? 'Editar cliente' : 'Cliente nuevo'} onAtras={() => volver(router)} />} pie={<BotonDegradado texto="Guardar" icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />}>
      <Aparece>
        <Hoja style={{ gap: espacios.m }}>
          <Campo etiqueta="Nombre" icono="person-outline" placeholder="Nombre y apellido" value={f.nombre} onChangeText={cambiar('nombre')} error={e.nombre} maxLength={60} />
          <Campo etiqueta="Teléfono (WhatsApp)" icono="call-outline" placeholder="70012345" keyboardType="phone-pad" value={f.telefono} onChangeText={cambiar('telefono')} error={e.telefono} ayuda="8 dígitos; sirve para recordarle el turno" />
          <Campo etiqueta="Nota" icono="create-outline" placeholder="Preferencias, alergias… (opcional)" value={f.nota} onChangeText={cambiar('nota')} error={e.nota} multiline maxLength={200} />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
