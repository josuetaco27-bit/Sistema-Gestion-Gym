export class ProcesarPagoUseCase {
  constructor(pagoRepository, socioRepository, pasarelaAdapter) {
    this.pagoRepository = pagoRepository;
    this.socioRepository = socioRepository;
    this.pasarelaAdapter = pasarelaAdapter;
  }

  async execute({ socioId, membresiaId, metodoPago, datosPago }) {
    if (!socioId || !membresiaId || !metodoPago) {
      const err = new Error('socioId, membresiaId y metodoPago son obligatorios.');
      err.statusCode = 400;
      throw err;
    }

    const socio = await this.socioRepository.findById(Number(socioId));
    if (!socio) {
      const err = new Error('El socio seleccionado no existe.');
      err.statusCode = 404;
      throw err;
    }

    const membresias = await this.socioRepository.findAllMembresias();
    const membresia = membresias.find((m) => Number(m.id) === Number(membresiaId));
    if (!membresia) {
      const err = new Error('El plan de membresía seleccionado no existe.');
      err.statusCode = 404;
      throw err;
    }

    // Delegar cobro al Adaptador de Pasarela (ADR-004)
    const resultadoPasarela = await this.pasarelaAdapter.procesarCobro({
      monto: membresia.precio,
      metodoPago,
      datosPago,
    });

    // Registrar transacción y activar membresía en PostgreSQL
    const pagoRegistrado = await this.pagoRepository.registrarPagoYActivarMembresia({
      socioId: Number(socioId),
      membresiaId: Number(membresiaId),
      monto: membresia.precio,
      metodoPago,
      referenciaPasarela: resultadoPasarela.referenciaPasarela,
      ultimosDigitos: resultadoPasarela.ultimosDigitos,
    });

    return {
      ...pagoRegistrado,
      socioNombre: `${socio.nombres} ${socio.apellidos}`,
      membresiaNombre: membresia.nombre,
      proveedor: resultadoPasarela.proveedor,
      mensaje: resultadoPasarela.mensaje,
    };
  }
}