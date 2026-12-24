import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Platform, View } from 'react-native';

import { Aparece, Avatar, BotonDegradado, Campo, EncabezadoApp, FilaCampos, FilaDato, Hoja, OpcionHoja, Pantalla, Pulsa, Separador, TituloSeccion, useDialogos } from '../../src/components/ui';
import { cambiarNombre } from '../../src/db/cuentas';
import { guardarFotoPerfil } from '../../src/db/perfil';
import { publicarFotoPerfil, useFotoPerfil } from '../../src/hooks/useFotoPerfil';
import { elegirFoto, type OrigenFoto } from '../../src/lib/foto';
import { volver } from '../../src/lib/navegacion';
import { etiquetaRol } from '../../src/lib/roles';
import { abrirSesion, cerrarSesion, useSesion } from '../../src/lib/sesion';
import { colores, espacios } from '../../src/ui/tokens';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '../../src/components/ui/Texto';

export default function Perfil() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const foto = useFotoPerfil();
  const [nombre, setNombre] = useState(sesion?.nombre ?? '');
  const [error, setError] = useState<string>();
  const [guardando, setGuardando] = useState(false);

  if (!sesion) return null;
  const s = sesion;

  async function poner(origen: OrigenFoto) {
    const r = await elegirFoto(origen);
    if (r === 'sin-permiso') return dialogos.avisar({ titulo: 'Sin permiso para la cámara', mensaje: 'Actívalo en los ajustes del teléfono.', tipo: 'aviso' });
    if (!r) return;
    await guardarFotoPerfil(db, s.cuentaId, r);
    publicarFotoPerfil(s.cuentaId, r);
    dialogos.toast('Foto de perfil actualizada');
  }

  async function quitarFoto() {
    const previa = foto;
    await guardarFotoPerfil(db, s.cuentaId, null);
    publicarFotoPerfil(s.cuentaId, null);
    dialogos.toast('Foto quitada', {
      accion: 'Deshacer',
      onAccion: async () => {
        await guardarFotoPerfil(db, s.cuentaId, previa);
        publicarFotoPerfil(s.cuentaId, previa);
      },
    });
  }

  function opcionesFoto() {
    dialogos.opciones('Foto de perfil', [
      { icono: 'images', texto: 'Elegir de la galería', onPress: () => poner('galeria') },
      ...(Platform.OS !== 'web' ? [{ icono: 'camera' as const, texto: 'Sacar una foto', onPress: () => poner('camara') }] : []),
      ...(foto ? [{ icono: 'trash' as const, texto: 'Quitar la foto', peligro: true, onPress: quitarFoto }] : []),
    ]);
  }

  async function guardarNombre() {
    if (nombre.trim().length < 3) return setError('Escribe tu nombre (al menos 3 letras).');
    setGuardando(true);
    try {
      await cambiarNombre(s.cuentaId, nombre);
      abrirSesion({ ...s, nombre: nombre.trim() });
      dialogos.toast('Nombre guardado');
    } finally {
      setGuardando(false);
    }
  }

  async function salir() {
    const ok = await dialogos.confirmar({ titulo: '¿Cerrar sesión?', mensaje: 'Los datos quedan guardados en este teléfono.', icono: 'log-out-outline', textoAceptar: 'Cerrar sesión' });
    if (ok) await cerrarSesion();
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Mi perfil" subtitulo={`@${s.usuario} · ${etiquetaRol(s.rol)}`} onAtras={() => volver(router)} />}>
      <Aparece>
        <Hoja relleno={espacios.xl} style={{ alignItems: 'center', gap: espacios.s }}>
          <Pulsa onPress={opcionesFoto} accessibilityLabel="Cambiar foto de perfil">
            <View>
              <Avatar nombre={s.nombre} foto={foto} tamano={108} />
              <View className="absolute right-0 bottom-0 w-[36px] h-[36px] rounded-boton bg-acento items-center justify-center border-[3px] border-white">
                <Ionicons name="camera" size={18} color={colores.blanco} />
              </View>
            </View>
          </Pulsa>
          <Text className="text-[21px] font-black text-tinta dark:text-noche-tinta mt-[8px]">{s.nombre}</Text>
          <Text className="text-[13.5px] text-gris dark:text-noche-gris">{etiquetaRol(s.rol)}{s.rol !== 'dueno' ? ` · titular: ${s.titular}` : ''}</Text>
        </Hoja>
      </Aparece>

      <Aparece indice={1}>
        <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
          <TituloSeccion titulo="Tus datos" icono="person" />
          <FilaCampos>
            <Campo
              etiqueta="Nombre que ven los demás"
              icono="person-outline"
              value={nombre}
              onChangeText={(t) => {
                setNombre(t);
                setError(undefined);
              }}
              error={error}
              autoCapitalize="words"
            />
            <View style={{ gap: 4 }}>
              <FilaDato etiqueta="Usuario" valor={`@${s.usuario}`} />
              <FilaDato etiqueta="Rol" valor={etiquetaRol(s.rol)} separador={false} />
            </View>
          </FilaCampos>
          <BotonDegradado texto="Guardar nombre" icono="checkmark-circle-outline" onPress={guardarNombre} cargando={guardando} deshabilitado={nombre.trim() === s.nombre} />
        </Hoja>
      </Aparece>

      <Aparece indice={2}>
        <TituloSeccion titulo="Cuenta y seguridad" icono="shield-checkmark" />
      </Aparece>
      <Aparece indice={3}>
        <Hoja relleno={espacios.m}>
          <OpcionHoja icono="key" texto="Cambiar contraseña" detalle="Pide la actual por seguridad" onPress={() => router.push('/cambiar-clave')} />
          <Separador />
          <OpcionHoja icono="options" texto="Preferencias" detalle="Tema claro u oscuro, tamaño del texto y avisos" onPress={() => router.push('/preferencias')} />
          <Separador />
          <OpcionHoja icono="log-out" texto="Cerrar sesión" detalle="En este teléfono" peligro onPress={salir} />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
