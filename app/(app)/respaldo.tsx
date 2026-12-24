import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { Aparece, BotonContorno, BotonDegradado, EncabezadoApp, FilaDato, Hoja, Pantalla, Restringido, TituloSeccion, useDialogos } from '../../src/components/ui';
import { datosNegocio } from '../../src/db/ajustes';
import { exportarBase, restaurarBase } from '../../src/db/respaldo';
import { useDatos } from '../../src/hooks/useDatos';
import { compartirTexto, elegirArchivoTexto } from '../../src/lib/archivos';
import { textoEstado } from '../../src/lib/turnos';
import { useSesion } from '../../src/lib/sesion';
import { aCSV } from '../../src/lib/csv';
import { hoyISO } from '../../src/lib/fechas';
import { volver } from '../../src/lib/navegacion';
import { reprogramarAvisos } from '../../src/lib/notificaciones';
import { leerRespaldo, nombreArchivoRespaldo, resumenRespaldo } from '../../src/lib/respaldo';
import { espacios } from '../../src/ui/tokens';
import { Text } from '../../src/components/ui/Texto';

export default function PantallaRespaldo() {
  return (
    <Restringido accion="respaldo">
      <Respaldo />
    </Restringido>
  );
}

function Respaldo() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const [ocupado, setOcupado] = useState<'json' | 'csv' | 'restaurar' | null>(null);
  const { datos, recargar } = useDatos(() => exportarBase(db), [db]);

  async function exportar() {
    setOcupado('json');
    try {
      const r = await exportarBase(db);
      await compartirTexto(nombreArchivoRespaldo(), JSON.stringify(r), 'application/json');
    } catch (e) {
      dialogos.avisar({ titulo: 'No se pudo exportar', mensaje: e instanceof Error ? e.message : 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setOcupado(null);
    }
  }

  async function exportarCsv() {
    setOcupado('csv');
    try {
      const filas = await db.getAllAsync<{ inicio: string; fin: string; cliente: string; telefono: string | null; servicio: string; profesional: string | null; estado: string; precio: number }>(
        `SELECT t.inicio, t.fin, c.nombre AS cliente, c.telefono, s.nombre AS servicio, p.nombre AS profesional, t.estado, t.precio
         FROM turnos t JOIN clientes c ON c.id = t.cliente_id JOIN servicios s ON s.id = t.servicio_id LEFT JOIN profesionales p ON p.id = t.profesional_id ORDER BY t.inicio`,
      );
      const csv = aCSV(
        ['Inicio', 'Fin', 'Cliente', 'Teléfono', 'Servicio', 'Profesional', 'Estado', 'Precio Bs'],
        filas.map((f) => [f.inicio, f.fin, f.cliente, f.telefono, f.servicio, f.profesional, textoEstado(f.estado as never), f.precio]),
      );
      await compartirTexto(`turnoya-turnos-${hoyISO()}.csv`, csv, 'text/csv');
    } catch (e) {
      dialogos.avisar({ titulo: 'No se pudo exportar', mensaje: e instanceof Error ? e.message : 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setOcupado(null);
    }
  }

  async function restaurar() {
    try {
      const archivo = await elegirArchivoTexto();
      if (!archivo) return;
      const leido = leerRespaldo(archivo.texto);
      if ('error' in leido) {
        dialogos.avisar({ titulo: 'Archivo no válido', mensaje: leido.error, tipo: 'error' });
        return;
      }
      const ok = await dialogos.confirmar({
        titulo: '¿Restaurar este respaldo?',
        mensaje: `«${archivo.nombre}» trae ${resumenRespaldo(leido.respaldo)}.\n\nSe reemplazan TODOS los datos actuales del negocio. Esta acción no se puede deshacer.`,
        tipo: 'aviso',
        peligro: true,
        textoAceptar: 'Restaurar',
      });
      if (!ok) return;
      setOcupado('restaurar');
      await restaurarBase(db, leido.respaldo);
      const c = await datosNegocio(db);
      await reprogramarAvisos(db, c.avisos, { rol: sesion?.rol ?? 'dueno', clienteId: sesion?.clienteId ?? null });
      await recargar();
      dialogos.avisar({ titulo: 'Respaldo restaurado', mensaje: 'Los datos del negocio son los del archivo.', tipo: 'exito' });
    } catch (e) {
      console.error(e);
      dialogos.avisar({ titulo: 'No se pudo restaurar', mensaje: 'El archivo no se pudo leer. Los datos actuales no cambiaron.', tipo: 'error' });
    } finally {
      setOcupado(null);
    }
  }

  const n = (t: keyof NonNullable<typeof datos>['tablas']) => String(datos?.tablas[t].length ?? '…');

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Respaldo" subtitulo="Que un teléfono perdido no borre tu negocio" onAtras={() => volver(router)} />}>
      <Aparece>
        <Hoja acento relleno={espacios.xl}>
          <TituloSeccion titulo="Lo que hay en este teléfono" icono="server" />
          <View style={{ marginTop: espacios.m }}>
            <FilaDato etiqueta="Clientes" valor={n('clientes')} />
            <FilaDato etiqueta="Servicios" valor={n('servicios')} />
            <FilaDato etiqueta="Profesionales" valor={n('profesionales')} />
            <FilaDato etiqueta="Turnos" valor={n('turnos')} />
            <FilaDato etiqueta="Pagos" valor={n('pagos')} />
            <FilaDato etiqueta="Lista de espera" valor={n('espera')} separador={false} />
          </View>
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <Hoja relleno={espacios.xl} style={{ gap: espacios.m }}>
          <TituloSeccion titulo="Guardar una copia" subtitulo="Un archivo con todo el negocio; guárdalo en tu nube o mándalo por correo" />
          <BotonDegradado texto="Exportar respaldo (JSON)" icono="cloud-download-outline" onPress={exportar} cargando={ocupado === 'json'} />
          <BotonContorno texto="Exportar turnos para planilla (CSV)" icono="grid-outline" onPress={exportarCsv} deshabilitado={!!ocupado} />
        </Hoja>
      </Aparece>
      <Aparece indice={2}>
        <Hoja relleno={espacios.xl} style={{ gap: espacios.m }}>
          <TituloSeccion titulo="Recuperar" subtitulo="En un teléfono nuevo, entra con tu cuenta y elige el archivo" />
          <BotonContorno texto={ocupado === 'restaurar' ? 'Restaurando…' : 'Restaurar desde un archivo'} icono="cloud-upload-outline" peligro onPress={restaurar} deshabilitado={!!ocupado} />
          <Text className="text-[12.5px] text-gris dark:text-noche-gris leading-[18px]">Restaurar reemplaza los datos actuales. Antes, exporta una copia por si acaso.</Text>
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
