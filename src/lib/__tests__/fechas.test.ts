import { diasEntre, edad, fechaCorta, fechaValida, inicioSemana, relativo, sumarDias, diasDeSemana } from '../fechas';

describe('fechas', () => {
  it('valida fechas reales', () => {
    expect(fechaValida('2026-02-28')).toBe(true);
    expect(fechaValida('2026-02-30')).toBe(false);
    expect(fechaValida('26-2-3')).toBe(false);
  });
  it('suma días y cuenta la diferencia cruzando meses y años', () => {
    expect(sumarDias('2026-12-30', 3)).toBe('2027-01-02');
    expect(diasEntre('2026-01-01', '2026-12-31')).toBe(364);
    expect(diasEntre('2026-03-10', '2026-03-01')).toBe(-9);
  });
  it('formatea y describe fechas', () => {
    expect(fechaCorta('2026-03-05')).toBe('05/03/2026');
    expect(fechaCorta(null)).toBe('—');
    expect(relativo('2026-03-06', '2026-03-05')).toBe('Mañana');
    expect(relativo('2026-03-01', '2026-03-05')).toBe('Hace 4 días');
  });
  it('calcula la semana de lunes a domingo', () => {
    expect(inicioSemana('2026-12-24')).toBe('2026-12-21');
    expect(inicioSemana('2026-12-27')).toBe('2026-12-21');
    expect(diasDeSemana('2026-12-21')).toHaveLength(7);
  });
  it('calcula la edad legible', () => {
    expect(edad('2023-01-10', '2026-03-01')).toBe('3 años');
    expect(edad('2025-01-10', '2026-03-15')).toBe('1 año y 2 meses');
    expect(edad('2025-12-01', '2026-03-05')).toBe('3 meses');
    expect(edad('2026-02-20', '2026-03-05')).toBe('Recién nacido');
    expect(edad(null, '2026-03-05')).toBe('Edad sin dato');
    expect(edad('2027-01-01', '2026-03-05')).toBe('Edad sin dato');
  });
});
