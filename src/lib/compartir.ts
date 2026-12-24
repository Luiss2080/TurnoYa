import { Platform, Share } from 'react-native';

/** Comparte un texto con la hoja del sistema; en un navegador sin «compartir», lo copia al portapapeles. */
export async function compartirTexto(texto: string, titulo: string): Promise<'compartido' | 'copiado' | 'cancelado'> {
  if (Platform.OS === 'web') {
    const nav = globalThis.navigator as Navigator | undefined;
    if (nav?.share) {
      try {
        await nav.share({ title: titulo, text: texto });
        return 'compartido';
      } catch {
        return 'cancelado';
      }
    }
    await nav?.clipboard?.writeText(texto).catch(() => undefined);
    return 'copiado';
  }
  const r = await Share.share({ message: texto, title: titulo });
  return r.action === Share.dismissedAction ? 'cancelado' : 'compartido';
}
