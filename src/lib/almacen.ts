import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * Almacén pequeño de preferencias: almacén seguro en el teléfono y localStorage en
 * el navegador (expo-secure-store no existe en web).
 */
export async function leer(clave: string): Promise<string | null> {
  if (Platform.OS === 'web') return globalThis.localStorage?.getItem(clave) ?? null;
  return SecureStore.getItemAsync(clave);
}

export async function guardar(clave: string, valor: string): Promise<void> {
  if (Platform.OS === 'web') return globalThis.localStorage?.setItem(clave, valor);
  await SecureStore.setItemAsync(clave, valor);
}

export async function borrar(clave: string): Promise<void> {
  if (Platform.OS === 'web') return globalThis.localStorage?.removeItem(clave);
  await SecureStore.deleteItemAsync(clave);
}
