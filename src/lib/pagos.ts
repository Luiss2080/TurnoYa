/** Anticipo y saldo del turno (HU-02, RB-05) y caja del día. Los totales se calculan desde los pagos. */
export type TipoPago = 'anticipo' | 'saldo' | 'devolucion';
export type MedioPago = 'efectivo' | 'qr' | 'transferencia' | 'tarjeta';

export const MEDIOS_PAGO: { valor: MedioPago; texto: string; icono: string }[] = [
  { valor: 'efectivo', texto: 'Efectivo', icono: 'cash-outline' },
  { valor: 'qr', texto: 'QR', icono: 'qr-code-outline' },
  { valor: 'transferencia', texto: 'Transferencia', icono: 'swap-horizontal-outline' },
  { valor: 'tarjeta', texto: 'Tarjeta', icono: 'card-outline' },
];

export const textoMedio = (m: string) => MEDIOS_PAGO.find((x) => x.valor === m)?.texto ?? m;
export const textoTipoPago = (t: string) => (t === 'anticipo' ? 'Anticipo' : t === 'saldo' ? 'Cobro del saldo' : 'Devolución');

export type Pago = { tipo: TipoPago; monto: number; medio: string; fecha: string };

const redondear = (n: number) => Math.round(n * 100) / 100;

/** Estado de cuenta del turno: anticipo, cobrado, devuelto y saldo pendiente (nunca negativo). */
export function cuentaTurno(precio: number, pagos: Pago[]) {
  const suma = (t: TipoPago) => redondear(pagos.filter((p) => p.tipo === t).reduce((s, p) => s + p.monto, 0));
  const anticipo = suma('anticipo');
  const cobrado = suma('saldo');
  const devuelto = suma('devolucion');
  const pagado = redondear(anticipo + cobrado - devuelto);
  return { precio, anticipo, cobrado, devuelto, pagado, saldo: Math.max(0, redondear(precio - anticipo - cobrado)) };
}

/** «12,5» → 12.5; vacío → null; inválido → NaN. */
export function leerMonto(texto: string): number | null {
  const t = texto.trim().replace(',', '.');
  if (!t) return null;
  return /^\d+(\.\d{1,2})?$/.test(t) ? Number(t) : NaN;
}

/** RB-02: monto en Bs mayor a 0 y que no pase del máximo permitido. */
export function validarMonto(texto: string, maximo: number, obligatorio = true): string | undefined {
  const n = leerMonto(texto);
  if (n === null) return obligatorio ? 'Completa este campo' : undefined;
  if (Number.isNaN(n) || n <= 0) return 'Escribe un monto en Bs mayor a 0';
  if (n > maximo + 0.001) return `No puede pasar de Bs ${maximo.toFixed(2).replace('.', ',')}`;
  return undefined;
}

export type MovimientoCaja = { tipo: 'ingreso' | 'egreso'; monto: number; medio: string };

/**
 * Caja del día: entradas por pagos de turnos y movimientos manuales, menos devoluciones y egresos.
 * `efectivo` es lo que tiene que haber en el cajón.
 */
export function resumenCaja(pagos: Pago[], movimientos: MovimientoCaja[]) {
  const porMedio: Record<string, number> = {};
  let entradas = 0;
  let salidas = 0;
  let efectivo = 0;
  const sumar = (medio: string, monto: number) => {
    porMedio[medio] = redondear((porMedio[medio] ?? 0) + monto);
    if (medio === 'efectivo') efectivo = redondear(efectivo + monto);
  };
  for (const p of pagos) {
    if (p.tipo === 'devolucion') {
      salidas += p.monto;
      sumar(p.medio, -p.monto);
    } else {
      entradas += p.monto;
      sumar(p.medio, p.monto);
    }
  }
  for (const m of movimientos) {
    if (m.tipo === 'egreso') {
      salidas += m.monto;
      sumar(m.medio, -m.monto);
    } else {
      entradas += m.monto;
      sumar(m.medio, m.monto);
    }
  }
  return {
    entradas: redondear(entradas),
    salidas: redondear(salidas),
    neto: redondear(entradas - salidas),
    efectivo,
    porMedio: MEDIOS_PAGO.map((m) => ({ ...m, monto: porMedio[m.valor] ?? 0 })).filter((m) => m.monto !== 0),
    anticipos: redondear(pagos.filter((p) => p.tipo === 'anticipo').reduce((s, p) => s + p.monto, 0)),
  };
}

/** Diferencia del arqueo: positivo sobra, negativo falta. */
export const diferenciaArqueo = (esperado: number, contado: number) => redondear(contado - esperado);
