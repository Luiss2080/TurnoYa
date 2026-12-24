import { Tabs, useRouter } from 'expo-router';

import { BarraInferior, useReducirMovimiento, type Pestana } from '../../../src/components/ui';
import { useSesion } from '../../../src/lib/sesion';

const PERSONAL: Record<string, Pestana> = {
  index: { icono: 'home-outline', iconoActivo: 'home', titulo: 'Inicio' },
  agenda: { icono: 'calendar-outline', iconoActivo: 'calendar', titulo: 'Agenda' },
  accion: { icono: 'add', iconoActivo: 'add', titulo: 'Turno' },
  clientes: { icono: 'people-outline', iconoActivo: 'people', titulo: 'Clientes' },
  ajustes: { icono: 'settings-outline', iconoActivo: 'settings', titulo: 'Ajustes' },
};

const CLIENTE: Record<string, Pestana> = {
  ...PERSONAL,
  agenda: { icono: 'calendar-outline', iconoActivo: 'calendar', titulo: 'Mis turnos' },
  accion: { icono: 'add', iconoActivo: 'add', titulo: 'Reservar' },
  clientes: { icono: 'time-outline', iconoActivo: 'time', titulo: 'Historial' },
};

export default function TabsLayout() {
  const router = useRouter();
  const sesion = useSesion();
  const cliente = sesion?.rol === 'cliente';
  const reducir = useReducirMovimiento();
  return (
    <Tabs
      // Transición entre pestañas: las pantallas se deslizan apenas al cambiar (sin movimiento si se pidió reducirlo).
      screenOptions={{ headerShown: false, animation: reducir ? 'none' : 'shift' }}
      tabBar={(props) => <BarraInferior {...props} pestanas={cliente ? CLIENTE : PERSONAL} central="accion" onCentral={() => router.push('/turno-nuevo')} />}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="agenda" />
      <Tabs.Screen name="accion" />
      <Tabs.Screen name="clientes" />
      <Tabs.Screen name="ajustes" />
    </Tabs>
  );
}
