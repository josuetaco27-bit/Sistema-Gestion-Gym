import crypto from 'node:crypto';

/**
 * Patrón Adapter (ADR-004):
 * Desacopla la lógica de negocio del proveedor externo de pagos (Culqi / Stripe / Yape).
 */
export class PasarelaPagoAdapter {
  constructor(proveedor = 'GiovaPay-Sandbox') {
    this.proveedor = proveedor;
  }

  async procesarCobro({ monto, metodoPago, datosPago = {} }) {
    if (!monto || Number(monto) <= 0) {
      const error = new Error('El monto a cobrar debe ser mayor a 0.');
      error.statusCode = 400;
      throw error;
    }

    let ultimosDigitos = null;

    if (metodoPago === 'TARJETA') {
      const numeroLimpio = String(datosPago.numeroTarjeta || '').replace(/\s+/g, '');
      if (!/^\d{16}$/.test(numeroLimpio)) {
        const error = new Error('Número de tarjeta inválido. Debe contener 16 dígitos.');
        error.statusCode = 400;
        throw error;
      }
      if (!datosPago.titular || !datosPago.expiracion || !/^\d{3,4}$/.test(String(datosPago.cvv || ''))) {
        const error = new Error('Complete titular, fecha de expiración y CVV válido.');
        error.statusCode = 400;
        throw error;
      }
      // Simulación realista de rechazo si la tarjeta termina en 0000
      if (numeroLimpio.endsWith('0000')) {
        const error = new Error('Transacción rechazada por el banco emisor (Fondos insuficientes).');
        error.statusCode = 402;
        throw error;
      }
      ultimosDigitos = numeroLimpio.slice(-4);
    } else if (metodoPago === 'YAPE_PLIN') {
      const codigo = String(datosPago.codigoAprobacion || '').trim();
      if (!/^\d{6}$/.test(codigo)) {
        const error = new Error('Ingrese el código de aprobación Yape/Plin de 6 dígitos.');
        error.statusCode = 400;
        throw error;
      }
      ultimosDigitos = codigo.slice(-4);
    } else if (metodoPago !== 'EFECTIVO') {
      const error = new Error('Método de pago no soportado. Use TARJETA, YAPE_PLIN o EFECTIVO.');
      error.statusCode = 400;
      throw error;
    }

    const referencia = `TX-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    return {
      aprobado: true,
      proveedor: this.proveedor,
      referenciaPasarela: referencia,
      ultimosDigitos,
      mensaje: `Cobro aprobado mediante ${this.proveedor}`,
    };
  }
}