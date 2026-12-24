import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Aparece, BotonDegradado, Campo, EncabezadoApp, Hoja, Pantalla, TituloSeccion, useDialogos } from '../src/components/ui';
import { crearEncargado, ERROR_USUARIO_TOMADO, sesionDe } from '../src/db/cuentas';
import { validarRegistro, type ErroresRegistro, type FormRegistro } from '../src/lib/cuenta';
import { abrirSesion, recordarCuenta } from '../src/lib/sesion';
import { volver } from '../src/lib/navegacion';
import { colores, espacios } from '../src/ui/tokens';
import { Text } from '../src/components/ui/Texto';
import { useTema } from '../src/ui/tema';

export default function Registro() {
  const { c } = useTema();
  const router = useRouter();
  const dialogos = useDialogos();
  const [f, setF] = useState<FormRegistro>({ nombre: '', usuario: '', clave: '', confirmar: '' });
  const [errores, setErrores] = useState<ErroresRegistro>({});
  const [guardando, setGuardando] = useState(false);
  // Al corregir un campo, su error se borra.
  const set = (k: keyof FormRegistro) => (v: string) => {
    setErrores((e) => ({ ...e, [k]: undefined }));
    setF((p) => ({ ...p, [k]: v }));
  };

  async function crear() {
    const e = validarRegistro(f);
    setErrores(e);
    if (Object.keys(e).length) return;
    setGuardando(true);
    try {
      const { cuenta, codigo } = await crearEncargado({ usuario: f.usuario, nombre: f.nombre, clave: f.clave });
      setGuardando(false);
      await dialogos.avisar({
        titulo: 'Guarda tu código de recuperación',
        mensaje: `${codigo}\n\nAnótalo en un lugar seguro: es la única forma de cambiar tu contraseña si la olvidas, porque TurnoYa no usa internet.`,
        icono: 'key-outline',
        tipo: 'exito',
        textoAceptar: 'Ya lo anoté',
      });
      await recordarCuenta(cuenta.id);
      abrirSesion(await sesionDe(cuenta));
      router.dismissAll();
      router.replace('/');
    } catch (err) {
      if (err instanceof Error && err.message === ERROR_USUARIO_TOMADO) setErrores({ usuario: ERROR_USUARIO_TOMADO });
      else {
        setGuardando(false);
        await dialogos.avisar({ titulo: 'No se pudo guardar', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
      }
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Crear tu negocio" subtitulo="Para barberías, peluquerías y consultorios" onAtras={() => volver(router, '/login')} />}
      pie={<BotonDegradado texto="Crear cuenta y entrar" icono="person-add-outline" onPress={crear} cargando={guardando} />}
    >
      <Aparece>
        <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
          <TituloSeccion titulo="Tus datos" subtitulo="Todo se guarda solo en este teléfono" />
          <Campo etiqueta="Tu nombre" icono="medkit-outline" placeholder="Dra. Ana Salvatierra" value={f.nombre} onChangeText={set('nombre')} error={errores.nombre} autoCapitalize="words" />
          <Campo etiqueta="Usuario" icono="person-outline" placeholder="ana.barberia" value={f.usuario} onChangeText={set('usuario')} error={errores.usuario} autoCapitalize="none" autoCorrect={false} />
          <Campo etiqueta="Contraseña" icono="lock-closed-outline" placeholder="Mínimo 6 caracteres" value={f.clave} onChangeText={set('clave')} error={errores.clave} secreto />
          <Campo etiqueta="Repite la contraseña" icono="shield-checkmark-outline" placeholder="Igual a la anterior" value={f.confirmar} onChangeText={set('confirmar')} error={errores.confirmar} secreto onSubmitEditing={crear} />
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <Hoja relleno={espacios.xl} style={[estilos.nota, { backgroundColor: c.suave }]}>
          <Text className="text-[15px] font-extrabold text-oscuro dark:text-noche-marca">Sin servidor ni suscripciones</Text>
          <Text className="text-[13.5px] text-profundo dark:text-noche-marca leading-[19px]">
            Los turnos, los clientes y la caja viven en este teléfono. Después carga tus servicios y profesionales en Ajustes › Negocio y da acceso a tu equipo y clientes desde Ajustes › Equipo.
          </Text>
        </Hoja>
      </Aparece>
      <View style={{ height: espacios.s }} />
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  nota: { backgroundColor: colores.rosaSuave, gap: 4 },
});
