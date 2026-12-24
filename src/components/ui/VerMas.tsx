import { Ionicons } from '@expo/vector-icons';

import { siguienteTanda } from '../../lib/listas';
import { Pulsa } from './Pulsa';
import { Text } from './Texto';
import { useTema } from '../../ui/tema';

/** Botón al pie de una lista larga: agrega la siguiente tanda de filas. No se muestra si no quedan. */
export function VerMas({ quedan, onPress, cosa = 'registros' }: { quedan: number; onPress: () => void; cosa?: string }) {
  const { c } = useTema();
  if (quedan <= 0) return null;
  const mas = siguienteTanda(quedan);
  return (
    <Pulsa
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Ver ${mas} ${cosa} más; quedan ${quedan}`}
      className="flex-row items-center justify-center gap-[8px] min-h-[48px] rounded-pildora border-[1.5px] border-borde-rosa dark:border-noche-borde bg-rosa-suave dark:bg-noche-suave px-[16px]"
    >
      <Ionicons name="chevron-down-circle" size={20} color={c.marca} />
      <Text className="text-[14px] font-extrabold text-profundo dark:text-noche-marca">
        Ver {mas} más · quedan {quedan}
      </Text>
    </Pulsa>
  );
}
