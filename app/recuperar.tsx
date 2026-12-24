import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Aparece, BotonDegradado, Campo, EncabezadoApp, Hoja, Pantalla, TituloSeccion, useDialogos } from '../src/components/ui';
import { recuperarConCodigo } from '../src/db/cuentas';
import { esperaRestante, guardarIntentos, intentosDe, registrarFallo, SIN_FALLOS, textoEspera } from '../src/lib/intentos';
import { normalizarCodigo } from '../src/lib/cuenta';
import { volver } from '../src/lib/navegacion';
import { colores, espacios } from '../src/ui/tokens';
import { Text } from '../src/components/ui/Texto';
import { useTema } from '../src/ui/tema';

type Form = { usuario: string; codigo: string; nueva: string; confirmar: string };

export default function Recuperar() {
  const { c } = useTema();
  const router = useRouter();
  const dialogos = useDialogos();
  const [f, setF] = useState<Form>({ usuario: '', codigo: '', nueva: '', confirmar: '' });
  const [errores, setErrores] = useState<Partial<Form>>({});
  const [guardando, setGuardando] = useState(false);
  // Al corregir un campo, su error se borra.
  const set = (k: keyof Form) => (v: string) => {
    setErrores((e) => ({ ...e, [k]: undefined }));
    setF((p) => ({ ...p, [k]: v }));
  };

  async function guardar() {
    const e: Partial<Form> = {};
    if (!f.usuario.trim()) e.usuario = 'Completa este campo';
    if (normalizarCodigo(f.codigo).length !== 8) e.codigo = 'El código tiene 8 letras y números (XXXX-XXXX)';
    if (f.nueva.length < 6) e.nueva = f.nueva ? 'Mínimo 6 caracteres' : 'Completa este campo';
    else if (f.confirmar !== f.nueva) e.confirmar = 'Las contraseñas no coinciden';
    setErrores(e);
    if (Object.keys(e).length) return;
    setGuardando(true);
    try {
      // El código también tiene límite de intentos (clave aparte de la del inicio de sesión).
      const quien = `recuperar:${f.usuario}`;
      const previos = await intentosDe(quien);
      const espera = esperaRestante(previos, Date.now());
      if (espera > 0) {
        setErrores({ codigo: `Demasiados intentos: espera ${textoEspera(espera)}` });
        return;
      }
      const r = await recuperarConCodigo(f.usuario, f.codigo, f.nueva);
      setGuardando(false);
      if (r === 'codigo-incorrecto') await guardarIntentos(quien, registrarFallo(previos, Date.now()));
      else if (r === 'ok') await guardarIntentos(quien, SIN_FALLOS);
      if (r === 'ok') {
        await dialogos.avisar({ titulo: 'Contraseña cambiada', mensaje: 'Ya puedes iniciar sesión con tu contraseña nueva.', tipo: 'exito' });
        volver(router, '/login');
      } else if (r === 'sin-cuenta') setErrores({ usuario: 'No hay una cuenta con ese usuario en este teléfono' });
      else if (r === 'codigo-incorrecto') setErrores({ codigo: 'El código no coincide' });
      else
        await dialogos.avisar({
          titulo: 'Pídeselo al encargado',
          mensaje: 'Las cuentas de profesionales y clientes no tienen código. El encargado del negocio puede ponerte una contraseña nueva desde Ajustes › Equipo.',
          icono: 'people-outline',
        });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Recuperar acceso" subtitulo="Con tu código de recuperación" onAtras={() => volver(router, '/login')} />}
      pie={<BotonDegradado texto="Cambiar contraseña" icono="key-outline" onPress={guardar} cargando={guardando} />}
    >
      <Aparece>
        <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
          <TituloSeccion titulo="Nueva contraseña" subtitulo="TurnoYa no usa internet: no podemos enviarte un correo" />
          <Campo etiqueta="Usuario" icono="person-outline" placeholder="Tu usuario" value={f.usuario} onChangeText={set('usuario')} error={errores.usuario} autoCapitalize="none" autoCorrect={false} />
          <Campo etiqueta="Código de recuperación" icono="key-outline" placeholder="XXXX-XXXX" value={f.codigo} onChangeText={set('codigo')} error={errores.codigo} autoCapitalize="characters" autoCorrect={false} ayuda="Te lo mostramos al crear la cuenta" />
          <Campo etiqueta="Contraseña nueva" icono="lock-closed-outline" placeholder="Mínimo 6 caracteres" value={f.nueva} onChangeText={set('nueva')} error={errores.nueva} secreto />
          <Campo etiqueta="Repite la contraseña" icono="shield-checkmark-outline" placeholder="Igual a la anterior" value={f.confirmar} onChangeText={set('confirmar')} error={errores.confirmar} secreto />
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <Hoja relleno={espacios.xl} style={[estilos.nota, { backgroundColor: c.suave }]}>
          <Text className="text-[13.5px] text-profundo dark:text-noche-marca leading-[19px]">¿Eres profesional o cliente del negocio? Pide al encargado que te ponga una contraseña nueva desde Ajustes › Equipo.</Text>
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  nota: { backgroundColor: colores.rosaSuave },
});
