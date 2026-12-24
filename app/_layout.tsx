import '../global.css';
import '../src/ui/nativewind';

import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { DialogosProvider } from '../src/components/ui';
import { EscalaTexto } from '../src/components/ui/Texto';
import { escalaDe, usePreferencias } from '../src/lib/preferencias';
import { aplicarTema, useTema } from '../src/ui/tema';

export default function RootLayout() {
  const p = usePreferencias();
  const { c } = useTema();
  // El tema elegido en Preferencias (claro, oscuro o el del sistema) se aplica a toda la app.
  useEffect(() => aplicarTema(p.tema), [p.tema]);
  return (
    <EscalaTexto.Provider value={escalaDe(p.texto)}>
      <SafeAreaProvider>
        <DialogosProvider>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.fondo } }}>
            <Stack.Screen name="(app)" />
            <Stack.Screen name="login" options={{ gestureEnabled: false }} />
            <Stack.Screen name="registro" />
            <Stack.Screen name="recuperar" />
            <Stack.Screen name="bienvenida" options={{ animation: 'fade' }} />
          </Stack>
        </DialogosProvider>
      </SafeAreaProvider>
    </EscalaTexto.Provider>
  );
}
