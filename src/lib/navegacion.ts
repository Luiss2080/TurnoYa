import type { Href, useRouter } from 'expo-router';

/**
 * Vuelve a la pantalla anterior; si no hay historial (en la web, al recargar o abrir
 * un enlace directo) va a la pantalla de respaldo en lugar de fallar.
 */
export function volver(router: ReturnType<typeof useRouter>, respaldo: Href = '/') {
  if (router.canGoBack()) router.back();
  else router.replace(respaldo);
}
