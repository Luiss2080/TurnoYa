import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Switch } from 'react-native';

import { EditorPlantilla } from '../../src/components/negocio/EditorPlantilla';
import { Aparece, BotonDegradado, Campo, Chips, EncabezadoApp, EsqueletoLista, Hoja, OpcionHoja, Pantalla, Restringido, TituloSeccion, useDialogos } from '../../src/components/ui';
import { datosNegocio, guardarDatosNegocio, guardarPlantilla, plantillas, restablecerPlantilla, type DatosNegocio } from '../../src/db/ajustes';
import { useDatos } from '../../src/hooks/useDatos';
import { RUBROS } from '../../src/lib/catalogo';
import { MARCAS, PLANTILLAS } from '../../src/lib/mensajes';
import { volver } from '../../src/lib/navegacion';
import { validarNegocio, type Errores, type FormNegocio } from '../../src/lib/validacion';
import { colores, espacios } from '../../src/ui/tokens';

export default function PantallaNegocio() {
  return (
    <Restringido accion="datosNegocio">
      <Negocio />
    </Restringido>
  );
}

/** Datos del negocio, anticipo sugerido y textos de WhatsApp (recordatorio, oferta, confirmación). */
function Negocio() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const { datos, recargar } = useDatos(async () => ({ negocio: await datosNegocio(db), textos: await plantillas(db) }), [db]);
  const [f, setF] = useState<DatosNegocio | null>(null);
  const [e, setE] = useState<Errores<FormNegocio> & { anticipo?: string }>({});
  const [guardando, setGuardando] = useState(false);
  useEffect(() => {
    if (datos && !f) setF(datos.negocio);
  }, [datos, f]);

  async function guardar() {
    if (!f) return;
    const errores: Errores<FormNegocio> & { anticipo?: string } = validarNegocio(f);
    if (!(f.anticipoSugerido >= 0 && f.anticipoSugerido <= 100)) errores.anticipo = 'Entre 0 y 100 %';
    setE(errores);
    if (Object.values(errores).some(Boolean)) return;
    setGuardando(true);
    await guardarDatosNegocio(db, f);
    setGuardando(false);
    dialogos.toast('Guardado correctamente.', { tipo: 'exito' });
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Datos del negocio" subtitulo="Nombre, anticipo y mensajes de WhatsApp" onAtras={() => volver(router)} />}>
      {!datos || !f ? (
        <EsqueletoLista />
      ) : (
        <>
          <Aparece>
            <Hoja style={{ gap: espacios.m }}>
              <Campo etiqueta="Nombre del negocio" icono="storefront-outline" value={f.nombre} onChangeText={(v) => setF({ ...f, nombre: v })} error={e.nombre} maxLength={60} />
              <Chips<string> etiqueta="Rubro" valor={f.rubro} onCambiar={(v) => setF({ ...f, rubro: v })} opciones={RUBROS.map((r) => ({ valor: r.valor, texto: r.texto, icono: r.icono as never }))} />
              <Campo etiqueta="Teléfono" icono="call-outline" keyboardType="phone-pad" value={f.telefono} onChangeText={(v) => setF({ ...f, telefono: v })} error={e.telefono} />
              <Campo etiqueta="Dirección" icono="location-outline" value={f.direccion} onChangeText={(v) => setF({ ...f, direccion: v })} error={e.direccion} maxLength={100} />
              <Campo etiqueta="Anticipo sugerido (%)" icono="wallet-outline" keyboardType="number-pad" value={String(f.anticipoSugerido)} onChangeText={(v) => setF({ ...f, anticipoSugerido: Number(v.replace(/\D/g, '')) || 0 })} error={e.anticipo} ayuda="Se propone al dar un turno; 0 = sin anticipo" />
              <OpcionHoja icono="notifications" texto="Avisos en el teléfono" detalle="Resumen de la agenda de mañana" derecha={<Switch value={f.avisos} onValueChange={(v) => setF({ ...f, avisos: v })} accessibilityLabel="Avisos en el teléfono" trackColor={{ true: colores.secundario, false: colores.linea }} thumbColor={colores.blanco} />} />
              <BotonDegradado texto="Guardar datos" icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />
            </Hoja>
          </Aparece>
          <Aparece indice={1}>
            <TituloSeccion titulo="Mensajes de WhatsApp" subtitulo={`Marcas: ${MARCAS.join(' ')}`} icono="logo-whatsapp" />
          </Aparece>
          {PLANTILLAS.map((p, i) => (
            <Aparece key={p.clave} indice={i + 2}>
              <Hoja>
                <EditorPlantilla
                  key={datos.textos[p.clave]}
                  titulo={p.titulo}
                  detalle={p.detalle}
                  texto={datos.textos[p.clave]}
                  onGuardar={async (t) => { await guardarPlantilla(db, p.clave, t); dialogos.toast('Texto guardado', { tipo: 'exito' }); recargar(); }}
                  onRestablecer={async () => { await restablecerPlantilla(db, p.clave); dialogos.toast('Texto original'); recargar(); }}
                />
              </Hoja>
            </Aparece>
          ))}
        </>
      )}
    </Pantalla>
  );
}
