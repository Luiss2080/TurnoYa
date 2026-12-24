import { TANDA, siguienteTanda, tanda } from '../listas';

describe('listas por tandas', () => {
  const mil = Array.from({ length: 1000 }, (_, i) => i);

  it('con 1.000 registros dibuja solo la primera tanda', () => {
    const { visibles, quedan } = tanda(mil, TANDA);
    expect(visibles).toHaveLength(40);
    expect(quedan).toBe(960);
  });

  it('«Ver más» suma otra tanda y al final no queda nada', () => {
    expect(tanda(mil, TANDA * 2).visibles).toHaveLength(80);
    expect(tanda(mil, 2000)).toEqual({ visibles: mil, quedan: 0 });
  });

  it('una lista corta se muestra entera', () => {
    expect(tanda([1, 2, 3], TANDA)).toEqual({ visibles: [1, 2, 3], quedan: 0 });
  });

  it('el botón ofrece como mucho una tanda', () => {
    expect(siguienteTanda(960)).toBe(40);
    expect(siguienteTanda(7)).toBe(7);
  });
});
