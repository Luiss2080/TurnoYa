import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

export type OrigenFoto = 'galeria' | 'camara';

/**
 * Abre la galería o la cámara, recorta en cuadrado y devuelve la foto como data URI comprimido
 * (se guarda en SQLite y viaja en el respaldo). Devuelve null si se cancela;
 * 'sin-permiso' si el sistema no dio acceso.
 */
export async function elegirFoto(origen: OrigenFoto): Promise<string | null | 'sin-permiso'> {
  const opciones: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.35, base64: true };
  if (origen === 'camara' && Platform.OS !== 'web') {
    const permiso = await ImagePicker.requestCameraPermissionsAsync();
    if (!permiso.granted) return 'sin-permiso';
  }
  const r = origen === 'camara' && Platform.OS !== 'web' ? await ImagePicker.launchCameraAsync(opciones) : await ImagePicker.launchImageLibraryAsync(opciones);
  if (r.canceled || !r.assets?.[0]) return null;
  const a = r.assets[0];
  if (a.base64) return `data:${a.mimeType ?? 'image/jpeg'};base64,${a.base64}`;
  return a.uri.startsWith('data:') ? a.uri : null;
}
