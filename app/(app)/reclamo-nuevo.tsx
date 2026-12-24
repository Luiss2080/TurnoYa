import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';

import { Aparece, BotonDegradado, Campo, Chips, EncabezadoApp, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { crearReclamo } from '../../src/db/reclamos';
import { useAvisoCambios } from '../../src/hooks/useAvisoCambios';
import { volver } from '../../src/lib/navegacion';
import { CATEGORIAS_RECLAMO, validarReclamo, type CategoriaReclamo } from '../../src/lib/reclamos';
import { useSesion } from '../../src/lib/sesion';
import { espacios } from '../../src/ui/tokens';
import { Text } from '../../src/components/ui/Texto';

export default function ReclamoNuevo() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const [categoria, setCategoria] = useState<CategoriaReclamo | ''>('');
  const [asunto, setAsunto] = useState('');
  const [detalle, setDetalle] = useState('');
  const [errores, setErrores] = useState<ReturnType<typeof validarReclamo>>({});
  const [guardando, setGuardando] = useState(false);
  const { permitirSalida } = useAvisoCambios(!!(categoria || asunto || detalle) && !guardando);

  async function enviar() {
    const e = validarReclamo({ categoria, asunto, detalle });
    setErrores(e);
    if (Object.keys(e).length || !sesion) return;
    setGuardando(true);
    try {
      const id = await crearReclamo(db, { cuenta_id: sesion.cuentaId, autor: sesion.nombre, cliente_id: sesion.clienteId, categoria, asunto, detalle });
      permitirSalida();
      dialogos.toast('Reclamo enviado: te avisamos cuando haya respuesta');
      router.replace({ pathname: '/reclamo/[id]', params: { id } });
    } catch {
      dialogos.avisar({ titulo: 'No se pudo enviar.', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Reclamo o sugerencia" subtitulo="Lo recibe el negocio y te responde aquí" onAtras={() => volver(router, '/ayuda')} />}
      pie={<BotonDegradado texto="Enviar" icono="send" onPress={enviar} cargando={guardando} />}
    >
      <Aparece>
        <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
          <TituloSeccion titulo="¿De qué se trata?" icono="pricetags" />
          <Chips<CategoriaReclamo>
            etiqueta="Categoría"
            valor={categoria || null}
            onCambiar={(v) => {
              setCategoria(v);
              setErrores((x) => ({ ...x, categoria: undefined }));
            }}
            opciones={CATEGORIAS_RECLAMO.map((c) => ({ valor: c.valor, texto: c.texto, icono: c.icono }))}
          />
          {errores.categoria ? <Text className="text-peligro dark:text-noche-peligro text-[13px] -mt-[8px]">{errores.categoria}</Text> : null}
          <Campo
            etiqueta="Asunto"
            icono="text-outline"
            placeholder="Por ejemplo: demora en la atención"
            value={asunto}
            onChangeText={(t) => {
              setAsunto(t);
              setErrores((x) => ({ ...x, asunto: undefined }));
            }}
            error={errores.asunto}
            maxLength={80}
          />
          <Campo
            etiqueta="Detalle"
            icono="chatbox-ellipses-outline"
            placeholder="Cuéntanos qué pasó, cuándo y con qué servicio"
            value={detalle}
            onChangeText={(t) => {
              setDetalle(t);
              setErrores((x) => ({ ...x, detalle: undefined }));
            }}
            error={errores.detalle}
            multiline
            maxLength={600}
            ayuda={`${detalle.length} de 600 caracteres`}
          />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
