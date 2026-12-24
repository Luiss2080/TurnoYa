import { armarRespaldo, leerRespaldo, nombreArchivoRespaldo, resumenRespaldo, TABLAS_RESPALDO } from '../respaldo';

const vacio = Object.fromEntries(TABLAS_RESPALDO.map((t) => [t, []])) as never;

describe('respaldo', () => {
  it('lee de vuelta lo que exporta', () => {
    const r = armarRespaldo({ ...(vacio as object), clientes: [{ id: 1, nombre: 'Mateo' }] } as never, new Date(2026, 2, 10));
    const leido = leerRespaldo(JSON.stringify(r));
    expect('respaldo' in leido && resumenRespaldo(leido.respaldo)).toBe('1 cliente, 0 servicios, 0 profesionales, 0 turnos y 0 personas en espera');
  });
  it('explica por qué un archivo no sirve', () => {
    expect(leerRespaldo('no es json')).toEqual({ error: expect.stringContaining('JSON') });
    expect(leerRespaldo('{"app":"Otra"}')).toEqual({ error: 'El archivo no es un respaldo de TurnoYa.' });
    expect(leerRespaldo(JSON.stringify({ app: 'TurnoYa', version: 1, tablas: {} }))).toEqual({ error: expect.stringContaining('clientes') });
  });
  it('un respaldo de la versión 1 (sin avisos, favoritos ni reclamos) se sigue leyendo', () => {
    const viejo = { app: 'TurnoYa', version: 1, creado: '2026-01-01T00:00:00Z', tablas: vacio };
    const leido = leerRespaldo(JSON.stringify(viejo));
    expect('respaldo' in leido && leido.respaldo.tablas.reclamos).toEqual([]);
  });
  it('nombra el archivo con la fecha', () => expect(nombreArchivoRespaldo(new Date(2026, 0, 5))).toBe('turnoya-respaldo-2026-01-05.json'));
});
