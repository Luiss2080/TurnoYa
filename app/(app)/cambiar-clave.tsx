import { useRouter } from 'expo-router';
import { useState } from 'react';

import { Aparece, BotonDegradado, Campo, EncabezadoApp, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { cambiarClave } from '../../src/db/cuentas';
import { validarCambioClave, type ErroresCambioClave, type FormCambioClave } from '../../src/lib/cuenta';
import { useSesion } from '../../src/lib/sesion';
import { volver } from '../../src/lib/navegacion';
import { espacios } from '../../src/ui/tokens';

export default function CambiarClave() {
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const [f, setF] = useState<FormCambioClave>({ actual: '', nueva: '', confirmar: '' });
  const [errores, setErrores] = useState<ErroresCambioClave>({});
  const [guardando, setGuardando] = useState(false);
  // Al corregir un campo, su error se borra.
  const set = (k: keyof FormCambioClave) => (v: string) => {
    setErrores((e) => ({ ...e, [k]: undefined }));
    setF((p) => ({ ...p, [k]: v }));
  };

  async function guardar() {
    const e = validarCambioClave(f);
    setErrores(e);
    if (Object.keys(e).length || !sesion) return;
    setGuardando(true);
    try {
      if (!(await cambiarClave(sesion.cuentaId, f.actual, f.nueva))) {
        setErrores({ actual: 'La contraseña actual no es correcta' });
        return;
      }
      await dialogos.avisar({ titulo: 'Contraseña cambiada', mensaje: 'La próxima vez entra con la nueva.', tipo: 'exito' });
      volver(router);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Cambiar contraseña" subtitulo={sesion ? `@${sesion.usuario}` : undefined} onAtras={() => volver(router)} />}
      pie={<BotonDegradado texto="Guardar contraseña" icono="key-outline" onPress={guardar} cargando={guardando} />}
    >
      <Aparece>
        <Hoja relleno={espacios.l} style={{ gap: espacios.l }}>
          <TituloSeccion titulo="Seguridad" subtitulo="Mínimo 6 caracteres, distinta de la actual" />
          <Campo etiqueta="Contraseña actual" icono="lock-open-outline" value={f.actual} onChangeText={set('actual')} secreto error={errores.actual} />
          <Campo etiqueta="Contraseña nueva" icono="lock-closed-outline" value={f.nueva} onChangeText={set('nueva')} secreto error={errores.nueva} />
          <Campo etiqueta="Repite la contraseña nueva" icono="shield-checkmark-outline" value={f.confirmar} onChangeText={set('confirmar')} secreto error={errores.confirmar} onSubmitEditing={guardar} />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
