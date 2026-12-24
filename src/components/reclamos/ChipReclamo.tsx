import { Chip, type TonoChip } from '../ui';
import { textoEstadoReclamo } from '../../lib/reclamos';

const TONO: Record<string, TonoChip> = { abierto: 'aviso', revision: 'info', resuelto: 'exito' };

export function ChipReclamo({ estado }: { estado: string }) {
  return <Chip texto={textoEstadoReclamo(estado)} tono={TONO[estado] ?? 'info'} />;
}
