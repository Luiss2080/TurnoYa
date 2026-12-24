import { Chip, type TonoChip } from '../ui';
import { ESTADOS_TURNO, textoEstado } from '../../lib/turnos';

const TONOS: Record<string, TonoChip> = { pendiente: 'aviso', confirmado: 'info', atendido: 'exito', ausente: 'peligro', cancelado: 'neutro' };

/** Chip del estado del turno (siempre con texto e ícono, no solo color). */
export function ChipEstado({ estado }: { estado: string }) {
  const icono = ESTADOS_TURNO.find((e) => e.valor === estado)?.icono as never;
  return <Chip texto={textoEstado(estado)} tono={TONOS[estado] ?? 'neutro'} icono={icono} />;
}
