import { cruces, finDe, horasDisponibles, normalizarHora, tramosSeCruzan } from '../agenda';

const ocupados = [
  { id: 1, inicio: '2026-12-28 10:00', fin: '2026-12-28 10:30', profesional_id: 1, estado: 'confirmado' },
  { id: 2, inicio: '2026-12-28 11:00', fin: '2026-12-28 12:00', profesional_id: 1, estado: 'cancelado' },
  { id: 3, inicio: '2026-12-28 10:00', fin: '2026-12-28 11:00', profesional_id: 2, estado: 'pendiente' },
];

describe('agenda', () => {
  it('RP-01: el cruce es por profesional y no cuenta cancelados ni el propio turno', () => {
    expect(cruces({ inicio: '2026-12-28 10:15', fin: '2026-12-28 10:45', profesional_id: 1 }, ocupados).map((o) => o.id)).toEqual([1]);
    expect(cruces({ inicio: '2026-12-28 11:15', fin: '2026-12-28 11:45', profesional_id: 1 }, ocupados)).toEqual([]);
    expect(cruces({ id: 1, inicio: '2026-12-28 10:15', fin: '2026-12-28 10:45', profesional_id: 1 }, ocupados)).toEqual([]);
    // Turno pegado (termina justo cuando empieza el otro) no es cruce.
    expect(cruces({ inicio: '2026-12-28 09:30', fin: '2026-12-28 10:00', profesional_id: 1 }, ocupados)).toEqual([]);
  });

  it('calcula las horas libres dentro del horario, sin cruces ni horas pasadas', () => {
    const tramos = [{ desde: '09:00', hasta: '11:00' }];
    expect(horasDisponibles('2026-12-28', 30, tramos, ocupados, 1)).toEqual(['09:00', '09:15', '09:30', '10:30']);
    expect(horasDisponibles('2026-12-28', 30, tramos, ocupados, 1, { ahora: '2026-12-28 09:20' })).toEqual(['09:30', '10:30']);
    expect(horasDisponibles('2026-12-28', 30, tramos, ocupados, 1, { ignorarId: 1 })).toContain('10:00');
  });

  it('suma la duración y valida horarios', () => {
    expect(finDe('2026-12-28', '23:45', 30)).toBe('2026-12-29 00:15');
    expect(normalizarHora('9')).toBe('09:00');
    expect(normalizarHora('930')).toBe('09:30');
    expect(tramosSeCruzan([{ dia: 1, desde: '09:00', hasta: '13:00' }, { dia: 1, desde: '12:00', hasta: '15:00' }])).toBe(true);
    expect(tramosSeCruzan([{ dia: 1, desde: '09:00', hasta: '13:00' }, { dia: 2, desde: '12:00', hasta: '15:00' }])).toBe(false);
  });
});
