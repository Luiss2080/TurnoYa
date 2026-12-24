import { accionesTurno, paraRecordar, puedeRecordar, validarCancelacion } from '../turnos';
import { cuentaTurno, resumenCaja } from '../pagos';
import { aceptarOferta, candidatosParaHueco, validarEspera, type Espera } from '../espera';
import { armarMensaje, enlaceWhatsApp, validarPlantilla } from '../mensajes';

const ahora = '2026-12-24 12:00';

describe('turnos y reglas', () => {
  it('RP-02: con anticipo hay que decir si se devuelve o se retiene', () => {
    expect(validarCancelacion({ anticipo: 20, destino: null, motivo: '' }).destino).toBeTruthy();
    expect(validarCancelacion({ anticipo: 20, destino: 'retenido', motivo: '' })).toEqual({});
    expect(validarCancelacion({ anticipo: 0, destino: null, motivo: '' })).toEqual({});
  });

  it('RP-03: un cancelado no se recuerda ni entra en la lista', () => {
    expect(puedeRecordar({ estado: 'cancelado', inicio: '2026-12-25 10:00' }, ahora).ok).toBe(false);
    expect(puedeRecordar({ estado: 'confirmado', inicio: '2026-12-25 10:00' }, ahora).ok).toBe(true);
    const lista = paraRecordar(
      [
        { estado: 'cancelado', inicio: '2026-12-25 09:00', recordado: null },
        { estado: 'pendiente', inicio: '2026-12-25 10:00', recordado: null },
        { estado: 'confirmado', inicio: '2026-12-26 10:00', recordado: null },
      ],
      '2026-12-25',
    );
    expect(lista).toHaveLength(1);
  });

  it('el cliente solo cambia lo suyo a futuro; el personal tiene todas las acciones', () => {
    expect(accionesTurno({ estado: 'pendiente', inicio: '2026-12-26 10:00' }, ahora, true).sort()).toEqual(['cancelar', 'reprogramar']);
    expect(accionesTurno({ estado: 'pendiente', inicio: '2026-12-20 10:00' }, ahora, true)).toEqual([]);
    expect(accionesTurno({ estado: 'confirmado', inicio: '2026-12-24 15:00' }, ahora, false)).toEqual(expect.arrayContaining(['atender', 'cancelar', 'recordar']));
  });

  it('cuenta del turno y caja del día', () => {
    const pagos = [
      { tipo: 'anticipo' as const, monto: 20, medio: 'qr', fecha: '' },
      { tipo: 'saldo' as const, monto: 30, medio: 'efectivo', fecha: '' },
      { tipo: 'devolucion' as const, monto: 10, medio: 'efectivo', fecha: '' },
    ];
    expect(cuentaTurno(50, pagos.slice(0, 1)).saldo).toBe(30);
    expect(cuentaTurno(50, pagos.slice(0, 2)).saldo).toBe(0);
    const r = resumenCaja(pagos, [{ tipo: 'egreso', monto: 5, medio: 'efectivo' }]);
    expect(r).toMatchObject({ entradas: 50, salidas: 15, neto: 35, efectivo: 15, anticipos: 20 });
  });

  it('RP-04 y RP-05: sin duplicados en espera y una sola oferta aceptada', () => {
    const lista: Espera[] = [
      { id: 1, cliente_id: 1, servicio_id: 1, profesional_id: null, desde: '2026-12-24', hasta: '2026-12-31', franja: 'manana', estado: 'esperando', creado: '2026-12-01' },
      { id: 2, cliente_id: 2, servicio_id: 1, profesional_id: 2, desde: '2026-12-24', hasta: '2026-12-31', franja: 'cualquiera', estado: 'esperando', creado: '2026-12-02' },
      { id: 3, cliente_id: 3, servicio_id: 2, profesional_id: null, desde: '2026-12-24', hasta: '2026-12-31', franja: 'cualquiera', estado: 'esperando', creado: '2026-12-03' },
    ];
    expect(validarEspera({ clienteId: 1, servicioId: 1, desde: '2026-12-28', hasta: '2027-01-05' }, lista, '2026-12-24').clienteId).toBeTruthy();
    expect(validarEspera({ clienteId: 1, servicioId: 1, desde: '2027-01-02', hasta: '2027-01-05' }, lista, '2026-12-24')).toEqual({});
    expect(candidatosParaHueco({ inicio: '2026-12-26 10:00', servicio_id: 1, profesional_id: 1 }, lista).map((e) => e.id)).toEqual([1]);
    const ofertas = aceptarOferta([{ id: 1, estado: 'enviada' as const }, { id: 2, estado: 'enviada' as const }], 2);
    expect(ofertas.map((o) => o.estado)).toEqual(['cerrada', 'aceptada']);
    expect(() => aceptarOferta(ofertas, 1)).toThrow();
  });

  it('arma el mensaje de WhatsApp', () => {
    const texto = armarMensaje('Hola {cliente}, {servicio} {cuando}', { cliente: 'Mateo', servicio: 'Corte', profesional: 'Andrés', inicio: '2026-12-26 10:30', negocio: 'X' });
    expect(texto).toContain('Mateo');
    expect(texto).toContain('10:30');
    expect(validarPlantilla('Hola {cliente}')).toBeTruthy();
    expect(enlaceWhatsApp('70012345', 'hola')).toBe('https://wa.me/59170012345?text=hola');
    expect(enlaceWhatsApp(null, 'hola')).toBeNull();
  });
});
