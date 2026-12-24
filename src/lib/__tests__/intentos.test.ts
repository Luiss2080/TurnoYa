import { ESPERA_MS, MAXIMO_INTENTOS, SIN_FALLOS, esperaRestante, intentosRestantes, leerEstado, registrarFallo, textoEspera } from '../intentos';

describe('límite de intentos al iniciar sesión', () => {
  it('bloquea 5 minutos al quinto fallo seguido', () => {
    let e = SIN_FALLOS;
    for (let i = 1; i < MAXIMO_INTENTOS; i++) {
      e = registrarFallo(e, 1000);
      expect(esperaRestante(e, 1000)).toBe(0);
      expect(intentosRestantes(e)).toBe(MAXIMO_INTENTOS - i);
    }
    e = registrarFallo(e, 1000);
    expect(esperaRestante(e, 1000)).toBe(ESPERA_MS);
    expect(esperaRestante(e, 1000 + ESPERA_MS)).toBe(0);
  });

  it('pasado el bloqueo vuelve a contar desde cero', () => {
    const bloqueado = { fallos: 0, hasta: 5000 };
    expect(registrarFallo(bloqueado, 6000)).toEqual({ fallos: 1, hasta: 0 });
  });

  it('muestra la espera en minutos o segundos', () => {
    expect(textoEspera(ESPERA_MS)).toBe('5 min');
    expect(textoEspera(61_000)).toBe('2 min');
    expect(textoEspera(30_000)).toBe('30 s');
  });

  it('un estado guardado dañado empieza de cero', () => {
    expect(leerEstado('{no es json')).toEqual(SIN_FALLOS);
    expect(leerEstado(null)).toEqual(SIN_FALLOS);
    expect(leerEstado('{"fallos":2,"hasta":0}')).toEqual({ fallos: 2, hasta: 0 });
  });
});
