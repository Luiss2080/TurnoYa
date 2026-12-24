/** Reemplazo para el navegador de pruebas: expo-file-system y la hoja de compartir no existen en web. */
import * as DocumentPicker from 'expo-document-picker';

/** Descarga el archivo en el navegador. */
export async function compartirTexto(nombre: string, contenido: string, tipo: string): Promise<void> {
  const url = URL.createObjectURL(new Blob([contenido], { type: `${tipo};charset=utf-8` }));
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombre;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export async function elegirArchivoTexto(): Promise<{ nombre: string; texto: string } | null> {
  const r = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/plain'], multiple: false });
  if (r.canceled || !r.assets?.length) return null;
  const a = r.assets[0];
  const texto = a.file ? await a.file.text() : await (await fetch(a.uri)).text();
  return { nombre: a.name, texto };
}
