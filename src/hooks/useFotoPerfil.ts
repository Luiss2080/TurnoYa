import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useSyncExternalStore } from 'react';

import { fotoPerfil } from '../db/perfil';
import { useSesion } from '../lib/sesion';

const cache = new Map<number, string | null>();
const oyentes = new Set<() => void>();

/** Actualiza la foto en todas las cabeceras al instante (después de guardarla en la base). */
export function publicarFotoPerfil(cuentaId: number, foto: string | null) {
  cache.set(cuentaId, foto);
  oyentes.forEach((o) => o());
}

/** Foto de perfil de la sesión actual (null si no tiene). */
export function useFotoPerfil(): string | null {
  const db = useSQLiteContext();
  const sesion = useSesion();
  const id = sesion?.cuentaId ?? 0;
  const foto = useSyncExternalStore(
    (o) => {
      oyentes.add(o);
      return () => oyentes.delete(o);
    },
    () => cache.get(id) ?? null,
    () => cache.get(id) ?? null,
  );
  useEffect(() => {
    if (!id || cache.has(id)) return;
    fotoPerfil(db, id)
      .then((f) => publicarFotoPerfil(id, f))
      .catch(() => undefined);
  }, [db, id]);
  return foto;
}
