import { aHex, ALFABETO_CODIGO, codigoDesdeBytes, derivarHash, normalizarCodigo, validarCambioClave, validarCredenciales, validarRegistro } from '../cuenta';

/** Resumen falso de 64 caracteres (FNV-1a repetido): en las pruebas no hay crypto nativo. */
const sha256 = async (t: string) => {
  let h = 0x811c9dc5;
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 0x01000193) >>> 0;
  return h.toString(16).padStart(8, '0').repeat(8);
};

describe('validarCredenciales', () => {
  it('acepta datos válidos', () => {
    expect(validarCredenciales('luis.r', 'secreto1')).toEqual({});
    expect(validarCredenciales('Luis@mail', '123456')).toEqual({});
  });
  it('exige ambos campos', () => {
    expect(validarCredenciales('', '')).toEqual({ usuario: 'Completa este campo', clave: 'Completa este campo' });
  });
  it('rechaza usuario corto o con símbolos y clave corta', () => {
    expect(validarCredenciales('ab', '123456').usuario).toBeDefined();
    expect(validarCredenciales('lu is', '123456').usuario).toBeDefined();
    expect(validarCredenciales('luis', '12345').clave).toBe('Mínimo 6 caracteres');
  });
});

describe('validarRegistro', () => {
  const ok = { nombre: 'Rosa Méndez', usuario: 'rosa', clave: 'secreto1', confirmar: 'secreto1' };
  it('acepta un registro completo', () => expect(validarRegistro(ok)).toEqual({}));
  it('exige el nombre y que las contraseñas coincidan', () => {
    expect(validarRegistro({ ...ok, nombre: '  ' }).nombre).toBe('Completa este campo');
    expect(validarRegistro({ ...ok, confirmar: 'otra123' }).confirmar).toBe('Las contraseñas no coinciden');
  });
  it('no pide confirmar si la contraseña ya es inválida', () => {
    expect(validarRegistro({ ...ok, clave: '123', confirmar: '' })).toEqual({ clave: 'Mínimo 6 caracteres' });
  });
});

describe('validarCambioClave', () => {
  it('pide una nueva distinta, larga y repetida', () => {
    expect(validarCambioClave({ actual: 'abc123', nueva: 'abc123', confirmar: 'abc123' }).nueva).toBe('Debe ser distinta de la actual');
    expect(validarCambioClave({ actual: 'abc123', nueva: 'nueva12', confirmar: 'nueva13' }).confirmar).toBe('Las contraseñas no coinciden');
    expect(validarCambioClave({ actual: '', nueva: '', confirmar: '' })).toEqual({ actual: 'Completa este campo', nueva: 'Completa este campo' });
    expect(validarCambioClave({ actual: 'abc123', nueva: 'nueva12', confirmar: 'nueva12' })).toEqual({});
  });
});

describe('código de recuperación', () => {
  it('tiene el formato XXXX-XXXX con letras que no se confunden', () => {
    const c = codigoDesdeBytes([0, 1, 2, 3, 250, 251, 252, 253]);
    expect(c).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    for (const letra of c.replace('-', '')) expect(ALFABETO_CODIGO).toContain(letra);
  });
  it('se compara sin guiones, espacios ni mayúsculas', () => {
    expect(normalizarCodigo(' rosa-2026 ')).toBe('ROSA2026');
  });
});

describe('derivarHash', () => {
  it('es determinista con la misma sal y cambia con otra sal o clave', async () => {
    const a = await derivarHash('sal1', 'secreto', sha256, 4);
    expect(a).toBe(await derivarHash('sal1', 'secreto', sha256, 4));
    expect(a).not.toBe(await derivarHash('sal2', 'secreto', sha256, 4));
    expect(a).not.toBe(await derivarHash('sal1', 'secreto2', sha256, 4));
    expect(a).toHaveLength(64);
  });
  it('no deja la contraseña a la vista', async () => {
    expect(await derivarHash('s', 'alquiler123', sha256, 2)).not.toContain('alquiler123');
  });
  it('aHex convierte bytes', () => expect(aHex([0, 15, 255])).toBe('000fff'));
});
