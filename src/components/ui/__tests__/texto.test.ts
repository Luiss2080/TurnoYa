import { escalar, medidasDeClase } from '../Texto';

describe('escala del texto', () => {
  it('lee el tamaño y el alto de línea de las clases', () => {
    expect(medidasDeClase('text-[13.5px] font-bold leading-[18px] text-gris')).toEqual({ fontSize: 13.5, lineHeight: 18 });
    expect(medidasDeClase('text-tinta')).toEqual({ fontSize: undefined, lineHeight: undefined });
  });

  it('con escala 1 no toca el estilo', () => {
    const s = { color: 'red' };
    expect(escalar(s, 1, 'text-[15px]')).toBe(s);
  });

  it('agranda el tamaño de la clase o el del estilo en línea', () => {
    expect(escalar(undefined, 1.3, 'text-[10px] leading-[20px]')).toEqual([undefined, { fontSize: 13, lineHeight: 26 }]);
    expect(escalar({ fontSize: 20 }, 1.15, 'text-[10px]')).toEqual([{ fontSize: 20 }, { fontSize: 23 }]);
  });

  it('el texto sin tamaño propio hereda el del padre (ya escalado)', () => {
    expect(escalar({ fontWeight: '800' }, 1.3, 'text-tinta')).toEqual({ fontWeight: '800' });
  });
});
