import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { Aparece, Aviso, BotonRedondo, Chip, Chips, EncabezadoApp, EsqueletoLista, Hoja, OpcionHoja, Pantalla, Separador } from '../../src/components/ui';
import { listarServicios } from '../../src/db/catalogo';
import { useDatos } from '../../src/hooks/useDatos';
import { textoDuracion } from '../../src/lib/agenda';
import { CATEGORIAS } from '../../src/lib/catalogo';
import { formatearMontoCorto } from '../../src/lib/format';
import { volver } from '../../src/lib/navegacion';
import { usePermiso } from '../../src/lib/sesion';
import { imagenCategoria, vacios } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

/** Catálogo de servicios con duración y precio, filtrado por categoría. */
export default function Servicios() {
  const db = useSQLiteContext();
  const router = useRouter();
  const editar = usePermiso('gestionarCatalogo');
  const [cat, setCat] = useState<string>('todas');
  const { datos, error, recargar } = useDatos(() => listarServicios(db), [db]);
  const usadas = new Set((datos ?? []).map((s) => s.categoria));
  const lista = (datos ?? []).filter((s) => cat === 'todas' || s.categoria === cat);

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Servicios" subtitulo="Duración y precio de cada uno" onAtras={() => volver(router)} acciones={editar ? <BotonRedondo icono="add" etiqueta="Servicio nuevo" onPress={() => router.push('/servicio-form')} /> : undefined} />}>
      {usadas.size > 1 ? (
        <Aparece>
          <Hoja>
            <Chips<string> etiqueta="Categoría" valor={cat} onCambiar={setCat} opciones={[{ valor: 'todas', texto: 'Todas' }, ...CATEGORIAS.filter((c) => usadas.has(c.valor)).map((c) => ({ valor: c.valor, texto: c.texto, icono: c.icono as never }))]} />
          </Hoja>
        </Aparece>
      ) : null}
      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <EsqueletoLista />
      ) : lista.length === 0 ? (
        <Aparece indice={1}>
          <Aviso imagen={vacios.servicios} titulo="Todavía no hay registros" mensaje="Carga tus servicios con su duración y precio para empezar a dar turnos." accion={editar ? 'Agregar servicio' : undefined} onAccion={() => router.push('/servicio-form')} />
        </Aparece>
      ) : (
        <Aparece indice={1}>
          <Hoja relleno={espacios.m}>
            {lista.map((s, i) => (
              <View key={s.id}>
                {i > 0 ? <Separador /> : null}
                <OpcionHoja
                  imagen={imagenCategoria(s.categoria)}
                  icono="cut"
                  texto={s.nombre}
                  detalle={`${textoDuracion(s.minutos)} · ${formatearMontoCorto(s.precio)}${s.descripcion ? ` · ${s.descripcion}` : ''}`}
                  derecha={s.activo ? undefined : <Chip texto="Inactivo" tono="neutro" />}
                  onPress={editar ? () => router.push({ pathname: '/servicio-form', params: { id: s.id } }) : undefined}
                />
              </View>
            ))}
          </Hoja>
        </Aparece>
      )}
    </Pantalla>
  );
}
