import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Image, Linking, View } from 'react-native';

import { Acordeon, Aparece, Buscador, EncabezadoApp, Hoja, OpcionHoja, Pantalla, Rejilla, Separador, TituloSeccion, useDialogos } from '../../src/components/ui';
import { datosNegocio } from '../../src/db/ajustes';
import { useDatos } from '../../src/hooks/useDatos';
import { preguntasPara } from '../../src/lib/ayuda';
import { enlaceWhatsApp } from '../../src/lib/mensajes';
import { volver } from '../../src/lib/navegacion';
import { useSesion } from '../../src/lib/sesion';
import { coincide } from '../../src/lib/texto';
import { vacios } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';
import { Text } from '../../src/components/ui/Texto';

export default function Ayuda() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const [busqueda, setBusqueda] = useState('');
  const [abierta, setAbierta] = useState<number | null>(0);
  const { datos: negocio } = useDatos(() => datosNegocio(db), [db]);
  const preguntas = preguntasPara(sesion?.rol ?? 'cliente').filter((p) => coincide(busqueda, p.pregunta, p.respuesta));

  function llamar() {
    if (!negocio?.telefono) return dialogos.avisar({ titulo: 'Sin teléfono', mensaje: 'El negocio todavía no cargó su teléfono en Ajustes.', tipo: 'aviso' });
    Linking.openURL(`tel:${negocio.telefono.replace(/\s/g, '')}`).catch(() => undefined);
  }

  function whatsapp() {
    const url = enlaceWhatsApp(negocio?.telefono, `Hola ${negocio?.nombre ?? ''}, te escribo desde TurnoYa.`);
    if (!url) return dialogos.avisar({ titulo: 'Sin WhatsApp', mensaje: 'El negocio todavía no cargó un teléfono válido.', tipo: 'aviso' });
    Linking.openURL(url).catch(() => dialogos.avisar({ titulo: 'No se pudo abrir WhatsApp', mensaje: 'Revisa que esté instalado.', tipo: 'error' }));
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Ayuda" subtitulo="Preguntas frecuentes, contacto y reclamos" onAtras={() => volver(router)} />}>
      <Aparece>
        <Hoja relleno={espacios.xl} style={{ alignItems: 'center', gap: espacios.s }}>
          <Image source={vacios.ayuda} style={{ width: 150, height: 150 }} resizeMode="contain" accessibilityIgnoresInvertColors />
          <Text className="text-[20px] font-black text-tinta dark:text-noche-tinta">¿En qué te ayudamos?</Text>
          <Text className="text-[14px] text-gris dark:text-noche-gris text-center">Busca tu duda o escríbenos.</Text>
          <View style={{ alignSelf: 'stretch', marginTop: espacios.s }}>
            <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar en las preguntas" />
          </View>
        </Hoja>
      </Aparece>

      <Rejilla maximo={2}>
        <View style={{ gap: espacios.m }}>
          <Aparece indice={1}>
            <TituloSeccion titulo="Preguntas frecuentes" subtitulo={`${preguntas.length} ${preguntas.length === 1 ? 'respuesta' : 'respuestas'}`} icono="help-circle" />
          </Aparece>
          <Aparece indice={2}>
            <Hoja relleno={espacios.l}>
              {preguntas.length === 0 ? (
                <Text className="text-[14px] text-gris dark:text-noche-gris text-center">Ninguna pregunta coincide. Escríbenos desde Reclamos y sugerencias.</Text>
              ) : (
                preguntas.map((p, i) => (
                  <View key={p.pregunta}>
                    {i > 0 ? <Separador /> : null}
                    <Acordeon pregunta={p.pregunta} respuesta={p.respuesta} abierto={abierta === i} onAlternar={() => setAbierta(abierta === i ? null : i)} />
                  </View>
                ))
              )}
            </Hoja>
          </Aparece>
        </View>

        <View style={{ gap: espacios.m }}>
          <Aparece indice={3}>
            <TituloSeccion titulo="Contacto" subtitulo={negocio?.nombre} icono="call" />
          </Aparece>
          <Aparece indice={4}>
            <Hoja relleno={espacios.m}>
              <OpcionHoja icono="call" texto="Llamar al negocio" detalle={negocio?.telefono || 'Sin teléfono cargado'} onPress={llamar} />
              <Separador />
              <OpcionHoja icono="logo-whatsapp" texto="Escribir por WhatsApp" detalle="Se abre el chat con el negocio" variante="exito" onPress={whatsapp} />
              {negocio?.direccion ? (
                <>
                  <Separador />
                  <OpcionHoja icono="location" texto="Dirección" detalle={negocio.direccion} variante="oscuro" />
                </>
              ) : null}
            </Hoja>
          </Aparece>
          <Aparece indice={5}>
            <TituloSeccion titulo="Reclamos y sugerencias" subtitulo="Con seguimiento de su estado" icono="chatbox-ellipses" />
          </Aparece>
          <Aparece indice={6}>
            <Hoja relleno={espacios.m}>
              <OpcionHoja icono="create" texto="Escribir un reclamo o sugerencia" detalle="Lo recibe el negocio y te responde aquí" variante="acento" onPress={() => router.push('/reclamo-nuevo')} />
              <Separador />
              <OpcionHoja icono="list" texto={sesion?.rol === 'cliente' ? 'Mis reclamos' : 'Reclamos recibidos'} detalle="Ver estado y respuestas" onPress={() => router.push('/reclamos')} />
              <Separador />
              <OpcionHoja icono="information-circle" texto="Acerca de TurnoYa" detalle="Versión, términos y privacidad" variante="oscuro" onPress={() => router.push('/acerca')} />
            </Hoja>
          </Aparece>
        </View>
      </Rejilla>
    </Pantalla>
  );
}
