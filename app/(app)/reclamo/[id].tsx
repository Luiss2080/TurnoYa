import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { Aparece, Aviso, BotonContorno, BotonDegradado, BotonRedondo, Campo, Cargando, Chips, EncabezadoApp, FilaDato, Hoja, HojaBase, Pantalla, TituloSeccion, useDialogos } from '../../../src/components/ui';
import { ChipReclamo } from '../../../src/components/reclamos/ChipReclamo';
import { borrarReclamo, obtenerReclamo, responderReclamo } from '../../../src/db/reclamos';
import { useDatos } from '../../../src/hooks/useDatos';
import { fechaCorta } from '../../../src/lib/fechas';
import { volver } from '../../../src/lib/navegacion';
import { ESTADOS_RECLAMO, pasoReclamo, textoCategoria, validarRespuesta, type EstadoReclamo } from '../../../src/lib/reclamos';
import { esPersonal } from '../../../src/lib/roles';
import { usePermiso, useSesion } from '../../../src/lib/sesion';
import { vacios } from '../../../src/ui/imagenes';
import { colores, espacios } from '../../../src/ui/tokens';
import { Text } from '../../../src/components/ui/Texto';
import { useTema } from '../../../src/ui/tema';

export default function DetalleReclamo() {
  const { c } = useTema();
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const personal = sesion ? esPersonal(sesion.rol) : false;
  const borra = usePermiso('borrar');
  const [respondiendo, setRespondiendo] = useState(false);
  const [estado, setEstado] = useState<EstadoReclamo>('revision');
  const [respuesta, setRespuesta] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [errorRespuesta, setErrorRespuesta] = useState<string>();
  // false = no existe o no es tuyo (el cliente solo abre los suyos); null = todavía cargando.
  const { datos, error, recargar } = useDatos(async () => {
    const x = await obtenerReclamo(db, Number(id));
    if (!x || (!personal && x.cuenta_id !== sesion?.cuentaId)) return false as const;
    return x;
  }, [db, id, personal, sesion?.cuentaId]);
  const r = datos || null;

  if (error || datos === false) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Reclamo" onAtras={() => volver(router, '/reclamos')} />}>
        {error ? (
          <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
        ) : (
          <Aviso imagen={vacios.busqueda} titulo="No encontramos este reclamo" mensaje="Puede que se haya borrado." accion="Volver" onAccion={() => volver(router, '/reclamos')} />
        )}
      </Pantalla>
    );
  }

  function abrirRespuesta() {
    if (!r) return;
    setEstado(r.estado === 'abierto' ? 'revision' : r.estado);
    setRespuesta(r.respuesta ?? '');
    setErrorRespuesta(undefined);
    setRespondiendo(true);
  }

  async function guardar() {
    if (!r) return;
    const problema = validarRespuesta(estado, respuesta);
    setErrorRespuesta(problema);
    if (problema) return;
    setGuardando(true);
    try {
      await responderReclamo(db, r.id, estado, respuesta);
      setRespondiendo(false);
      dialogos.toast('Respuesta guardada: el autor la ve en sus avisos');
      recargar();
    } catch (e) {
      console.error(e);
      dialogos.avisar({ titulo: 'No se pudo guardar', mensaje: 'No se pudo guardar. Intenta de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  async function borrar() {
    if (!r) return;
    const ok = await dialogos.confirmar({ titulo: '¿Borrar el reclamo?', mensaje: 'Se borra con su respuesta. No se puede deshacer.', peligro: true, icono: 'trash-outline', textoAceptar: 'Borrar' });
    if (!ok) return;
    try {
      await borrarReclamo(db, r.id);
      dialogos.toast('Reclamo borrado', { tipo: 'info' });
      volver(router, '/reclamos');
    } catch (e) {
      console.error(e);
      dialogos.avisar({ titulo: 'No se pudo borrar', mensaje: 'Intenta de nuevo.', tipo: 'error' });
    }
  }

  const paso = r ? pasoReclamo(r.estado) : 0;
  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo={r?.asunto ?? 'Reclamo'}
          subtitulo={r ? `${textoCategoria(r.categoria)} · ${fechaCorta(r.creado.slice(0, 10))}` : undefined}
          onAtras={() => volver(router, '/reclamos')}
          acciones={borra && r ? <BotonRedondo icono="trash-outline" etiqueta="Borrar reclamo" onPress={borrar} /> : null}
        />
      }
      pie={personal && r ? <BotonDegradado texto={r.respuesta ? 'Cambiar respuesta' : 'Responder'} icono="chatbubble-ellipses" onPress={abrirRespuesta} /> : undefined}
    >
      {!r ? (
        <Cargando />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
              <View className="flex-row items-center justify-between">
                <Text className="text-[12px] text-gris dark:text-noche-gris font-extrabold uppercase tracking-[0.5px]">Seguimiento</Text>
                <ChipReclamo estado={r.estado} />
              </View>
              <View className="flex-row" accessibilityLabel={`Estado: paso ${paso + 1} de 3`}>
                {ESTADOS_RECLAMO.map((e, i) => (
                  <View key={e.valor} className="flex-1 items-center gap-[6px]">
                    <View className={`w-[30px] h-[30px] rounded-[15px] border-[2px] items-center justify-center z-[1] ${i <= paso ? 'bg-secundario border-secundario' : 'border-linea dark:border-noche-linea bg-white dark:bg-noche-superficie'}`}>
                      <Ionicons name={i < paso || r.estado === 'resuelto' ? 'checkmark' : i === paso ? 'ellipse' : 'ellipse-outline'} size={i === paso && r.estado !== 'resuelto' ? 10 : 16} color={i <= paso ? colores.blanco : colores.gris} />
                    </View>
                    {i < ESTADOS_RECLAMO.length - 1 ? <View className={`absolute top-[14px] left-[60%] right-[-40%] h-[3px] ${i < paso ? 'bg-secundario' : 'bg-linea dark:bg-noche-linea'}`} /> : null}
                    <Text className="text-[12.5px] text-gris dark:text-noche-gris text-center" style={i <= paso && { color: c.tinta, fontWeight: '800' }}>{e.texto}</Text>
                  </View>
                ))}
              </View>
            </Hoja>
          </Aparece>

          <Aparece indice={1}>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.s }}>
              <TituloSeccion titulo="Lo que nos contaste" icono="chatbox-ellipses" />
              <Text className="text-[15px] text-tinta dark:text-noche-tinta leading-[22px]">{r.detalle}</Text>
              <FilaDato etiqueta="Escrito por" valor={r.autor} />
              <FilaDato etiqueta="Última actualización" valor={fechaCorta(r.actualizado.slice(0, 10))} />
            </Hoja>
          </Aparece>

          <Aparece indice={2}>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.s }}>
              <TituloSeccion titulo="Respuesta del negocio" icono="storefront" />
              <Text className={`${r.respuesta ? 'text-[15px] text-tinta dark:text-noche-tinta leading-[22px]' : 'text-[14px] text-gris dark:text-noche-gris leading-[20px]'}`}>{r.respuesta ?? 'Todavía no hay respuesta. Te avisamos dentro de la app cuando la haya.'}</Text>
            </Hoja>
          </Aparece>
          {!personal ? <BotonContorno texto="Escribir otro reclamo" icono="create-outline" onPress={() => router.push('/reclamo-nuevo')} /> : null}
        </>
      )}

      <HojaBase visible={respondiendo} titulo="Responder reclamo" onCerrar={() => setRespondiendo(false)}>
        <View style={{ gap: espacios.l }}>
          <Chips<EstadoReclamo> etiqueta="Estado" valor={estado} onCambiar={setEstado} opciones={ESTADOS_RECLAMO.map((e) => ({ valor: e.valor, texto: e.texto }))} />
          <Campo etiqueta="Respuesta" icono="chatbubble-outline" placeholder="Escribe la respuesta para el autor" value={respuesta} onChangeText={setRespuesta} multiline maxLength={600} error={errorRespuesta} />
          <BotonDegradado texto="Guardar respuesta" icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />
        </View>
      </HojaBase>
    </Pantalla>
  );
}
