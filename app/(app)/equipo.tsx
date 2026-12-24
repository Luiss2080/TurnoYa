import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { Aparece, Aviso, BotonContorno, BotonDegradado, BotonRedondo, Campo, Cargando, Chip, Chips, EncabezadoApp, Hoja, OpcionHoja, Pantalla, Restringido, Separador, TituloSeccion, useDialogos } from '../../src/components/ui';
import { crearCuentaEquipo, eliminarCuentaEquipo, ERROR_USUARIO_TOMADO, listarEquipo, restablecerClaveEquipo, type Cuenta } from '../../src/db/cuentas';
import { listarClientes, listarProfesionales } from '../../src/db/catalogo';
import { useDatos } from '../../src/hooks/useDatos';
import { validarRegistro, type ErroresRegistro, type FormRegistro } from '../../src/lib/cuenta';
import { cantidad } from '../../src/lib/format';
import { volver } from '../../src/lib/navegacion';
import { etiquetaRol } from '../../src/lib/roles';
import { useSesion } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { colores, espacios } from '../../src/ui/tokens';
import { Text } from '../../src/components/ui/Texto';

type RolEquipo = 'profesional' | 'cliente';
const VACIO: FormRegistro = { nombre: '', usuario: '', clave: '', confirmar: '' };

export default function PantallaEquipo() {
  return (
    <Restringido accion="gestionarEquipo">
      <Equipo />
    </Restringido>
  );
}

function Equipo() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const [creando, setCreando] = useState(false);
  const [rol, setRol] = useState<RolEquipo>('profesional');
  const [ficha, setFicha] = useState<{ id: number; nombre: string } | null>(null);
  const [f, setF] = useState<FormRegistro>(VACIO);
  const [errores, setErrores] = useState<ErroresRegistro & { ficha?: string }>({});
  const [restablecer, setRestablecer] = useState<Cuenta | null>(null);
  const [clave, setClave] = useState('');
  const [errorClave, setErrorClave] = useState<string>();
  const [guardando, setGuardando] = useState(false);

  const { datos, error, recargar } = useDatos(async () => {
    const [cuentas, clientes, profesionales] = await Promise.all([listarEquipo(sesion!.cuentaId), listarClientes(db), listarProfesionales(db)]);
    return { cuentas, clientes, profesionales };
  }, [db, sesion?.cuentaId]);

  // Al corregir un campo, su error se borra.
  const set = (k: keyof FormRegistro) => (v: string) => {
    setErrores((e) => ({ ...e, [k]: undefined }));
    setF((p) => ({ ...p, [k]: v }));
  };
  const fichas = (r: RolEquipo) => (r === 'cliente' ? datos?.clientes ?? [] : datos?.profesionales ?? []).map((x) => ({ id: x.id, nombre: x.nombre }));
  const nombreFicha = (c: Cuenta) => fichas(c.rol as RolEquipo).find((t) => t.id === c.ficha_id)?.nombre;

  function elegirFicha() {
    const conAcceso = new Set(datos?.cuentas.filter((c) => c.rol === rol).map((c) => c.ficha_id));
    dialogos.opciones(
      rol === 'cliente' ? 'Ficha del cliente' : 'Profesional',
      fichas(rol).map((t) => ({
        icono: (rol === 'cliente' ? 'person' : 'cut') as 'person',
        texto: t.nombre,
        detalle: conAcceso.has(t.id) ? 'Ya tiene acceso' : 'Sin acceso todavía',
        marcada: ficha?.id === t.id,
        onPress: () => {
          setFicha({ id: t.id, nombre: t.nombre });
          setF((p) => ({ ...p, nombre: p.nombre || t.nombre }));
        },
      })),
    );
  }

  async function crear() {
    const e: ErroresRegistro & { ficha?: string } = validarRegistro(f);
    if (!ficha) e.ficha = rol === 'cliente' ? 'Elige la ficha del cliente' : 'Elige el profesional';
    setErrores(e);
    if (Object.keys(e).length || !sesion) return;
    setGuardando(true);
    try {
      await crearCuentaEquipo(sesion.cuentaId, { usuario: f.usuario, nombre: f.nombre, clave: f.clave, rol, ficha_id: ficha?.id });
      setCreando(false);
      setF(VACIO);
      setFicha(null);
      await recargar();
      dialogos.avisar({
        titulo: 'Acceso creado',
        mensaje: `Entrega el usuario «${f.usuario.trim()}» y la contraseña a ${f.nombre.trim()}. ${rol === 'cliente' ? 'Va a ver solo sus turnos y podrá reservar, cancelar o reprogramar.' : 'Va a ver la agenda, dar turnos y cobrar.'}`,
        tipo: 'exito',
      });
    } catch (err) {
      if (err instanceof Error && err.message === ERROR_USUARIO_TOMADO) setErrores({ usuario: ERROR_USUARIO_TOMADO });
      else dialogos.avisar({ titulo: 'No se pudo crear', mensaje: err instanceof Error ? err.message : 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  async function guardarClave() {
    if (!restablecer || !sesion) return;
    if (clave.length < 6) return setErrorClave(clave ? 'Mínimo 6 caracteres' : 'Completa este campo');
    await restablecerClaveEquipo(sesion.cuentaId, restablecer.id, clave);
    setRestablecer(null);
    setClave('');
    dialogos.avisar({ titulo: 'Contraseña cambiada', mensaje: `Avísale a ${restablecer.nombre} su contraseña nueva.`, tipo: 'exito' });
  }

  async function quitar(c: Cuenta) {
    const ok = await dialogos.confirmar({ titulo: `¿Quitar el acceso de ${c.nombre}?`, mensaje: 'Ya no va a poder entrar. Los datos del negocio no se borran.', tipo: 'aviso', peligro: true, textoAceptar: 'Quitar acceso' });
    if (!ok || !sesion) return;
    await eliminarCuentaEquipo(sesion.cuentaId, c.id);
    recargar();
  }

  function opciones(c: Cuenta) {
    dialogos.opciones(c.nombre, [
      { icono: 'key', texto: 'Poner contraseña nueva', detalle: 'Si la olvidó', onPress: () => setRestablecer(c) },
      { icono: 'person-remove', texto: 'Quitar acceso', peligro: true, onPress: () => quitar(c) },
    ]);
  }

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo="Equipo y accesos"
          subtitulo={!datos ? 'Cargando…' : datos.cuentas.length ? `${cantidad(datos.cuentas.length, 'cuenta')} además de la tuya` : 'Solo tu cuenta por ahora'}
          onAtras={() => volver(router)}
          acciones={!creando ? <BotonRedondo icono="person-add" etiqueta="Dar acceso" onPress={() => setCreando(true)} /> : null}
        />
      }
    >
      {restablecer ? (
        <Aparece>
          <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
            <TituloSeccion titulo="Contraseña nueva" subtitulo={`Para @${restablecer.usuario}`} />
            <Campo etiqueta="Contraseña nueva" icono="lock-closed-outline" value={clave} onChangeText={setClave} secreto error={errorClave} />
            <BotonDegradado texto="Guardar contraseña" icono="key-outline" onPress={guardarClave} />
            <BotonContorno texto="Cancelar" onPress={() => setRestablecer(null)} />
          </Hoja>
        </Aparece>
      ) : null}

      {creando ? (
        <Aparece>
          <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
            <TituloSeccion titulo="Nuevo acceso" subtitulo="Cada persona entra con su usuario en este teléfono" />
            <Chips<RolEquipo>
              etiqueta="Rol"
              valor={rol}
              onCambiar={(r) => {
                setRol(r);
                setFicha(null);
              }}
              opciones={[
                { valor: 'profesional', texto: 'Profesional', icono: 'cut' },
                { valor: 'cliente', texto: 'Cliente', icono: 'person' },
              ]}
            />
            {(
              <View style={{ gap: 6 }}>
                <View className="border-[1.5px] border-linea dark:border-noche-linea rounded-boton px-[8px]" style={errores.ficha ? { borderColor: colores.peligro } : null}>
                  <OpcionHoja icono="person" texto={ficha ? ficha.nombre : rol === 'cliente' ? 'Elegir ficha del cliente' : 'Elegir profesional'} detalle={rol === 'cliente' ? 'Solo verá los turnos de esta ficha' : 'Su agenda y sus turnos'} onPress={elegirFicha} />
                </View>
                {errores.ficha ? <Text className="text-peligro dark:text-noche-peligro text-[12.5px] font-semibold ml-[12px]">{errores.ficha}</Text> : null}
              </View>
            )}
            <Campo etiqueta="Nombre" icono="happy-outline" value={f.nombre} onChangeText={set('nombre')} error={errores.nombre} autoCapitalize="words" />
            <Campo etiqueta="Usuario" icono="person-outline" value={f.usuario} onChangeText={set('usuario')} error={errores.usuario} autoCapitalize="none" autoCorrect={false} />
            <Campo etiqueta="Contraseña" icono="lock-closed-outline" value={f.clave} onChangeText={set('clave')} error={errores.clave} secreto />
            <Campo etiqueta="Repite la contraseña" icono="shield-checkmark-outline" value={f.confirmar} onChangeText={set('confirmar')} error={errores.confirmar} secreto />
            <BotonDegradado texto="Crear acceso" icono="person-add-outline" onPress={crear} cargando={guardando} />
            <BotonContorno texto="Cancelar" onPress={() => setCreando(false)} />
          </Hoja>
        </Aparece>
      ) : null}

      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <Cargando />
      ) : datos.cuentas.length === 0 ? (
        !creando ? (
          <Aviso imagen={vacios.equipo} titulo="Solo tú por ahora" mensaje="Da acceso a tus profesionales o a tus clientes, para que vean su agenda y reserven solos." accion="Dar acceso" iconoAccion="person-add-outline" onAccion={() => setCreando(true)} />
        ) : null
      ) : (
        <Aparece indice={1}>
          <Hoja relleno={espacios.m}>
            {datos.cuentas.map((c, i) => (
              <View key={c.id}>
                {i > 0 ? <Separador /> : null}
                <OpcionHoja
                  icono={c.rol === 'cliente' ? 'person' : 'cut'}
                  variante={c.rol === 'cliente' ? 'acento' : 'marca'}
                  texto={c.nombre}
                  detalle={`@${c.usuario} · ${nombreFicha(c) ?? 'ficha borrada'}`}
                  onPress={() => opciones(c)}
                  derecha={<Chip tono={c.rol === 'cliente' ? 'aviso' : 'info'} texto={etiquetaRol(c.rol)} />}
                />
              </View>
            ))}
          </Hoja>
        </Aparece>
      )}
    </Pantalla>
  );
}
