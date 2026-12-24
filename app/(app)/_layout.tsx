import { Redirect, Stack } from 'expo-router';
import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { migrarBaseDeDatos } from '../../src/db';
import { datosNegocio } from '../../src/db/ajustes';
import { obtenerCuenta, sesionDe } from '../../src/db/cuentas';
import { reprogramarAvisos } from '../../src/lib/notificaciones';
import { abrirSesion, cuentaRecordada, useSesion } from '../../src/lib/sesion';
import { useTema } from '../../src/ui/tema';
import { colores } from '../../src/ui/tokens';

/** Reprograma los recordatorios locales al entrar (el cliente los suyos; el personal, el resumen diario). */
function Avisos({ rol, clienteId }: { rol: string; clienteId: number | null }) {
  const db = useSQLiteContext();
  useEffect(() => {
    datosNegocio(db)
      .then((n) => reprogramarAvisos(db, n.avisos, { rol, clienteId }))
      .catch(() => undefined);
  }, [db, rol, clienteId]);
  return null;
}

/**
 * Zona con sesión: abre la base del negocio de la cuenta.
 * Sin sesión (o al cerrarla) vuelve al inicio de sesión.
 */
export default function AppLayout() {
  const { c } = useTema();
  const sesion = useSesion();
  const [revisando, setRevisando] = useState(sesion === null);

  useEffect(() => {
    if (sesion) return;
    (async () => {
      const id = await cuentaRecordada();
      const cuenta = id ? await obtenerCuenta(id) : null;
      if (cuenta) abrirSesion(await sesionDe(cuenta));
    })()
      .catch(() => undefined)
      .finally(() => setRevisando(false));
    // Solo al montar: si después se cierra la sesión, se redirige al login.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!sesion) {
    if (revisando) {
      return (
        <View className="flex-1 bg-profundo items-center justify-center">
          <ActivityIndicator color={colores.blanco} size="large" />
        </View>
      );
    }
    return <Redirect href="/login" />;
  }

  return (
    <SQLiteProvider key={sesion.base} databaseName={sesion.base} onInit={migrarBaseDeDatos}>
      <Avisos rol={sesion.rol} clienteId={sesion.clienteId} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.fondo } }} />
    </SQLiteProvider>
  );
}
