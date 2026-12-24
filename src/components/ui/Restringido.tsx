import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';

import { volver } from '../../lib/navegacion';
import type { Accion } from '../../lib/roles';
import { usePermiso } from '../../lib/sesion';
import { vacios } from '../../ui/imagenes';
import { Aviso } from './Aviso';
import { EncabezadoApp } from './EncabezadoApp';
import { Pantalla } from './Pantalla';

/** Muestra la pantalla solo si la cuenta tiene el permiso; si no, explica y ofrece volver. */
export function Restringido({ accion, children }: { accion: Accion; children: ReactNode }) {
  const router = useRouter();
  const ok = usePermiso(accion);
  if (ok) return <>{children}</>;
  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Sin acceso" onAtras={() => volver(router)} />}>
      <Aviso imagen={vacios.ayuda} titulo="Esta parte no es para tu cuenta" mensaje="Pídele al encargado del local que lo haga por ti." accion="Volver" onAccion={() => volver(router)} />
    </Pantalla>
  );
}
