export class ReservarCupoUseCase {
  constructor(reservaRepository, socioRepository) {
    this.reservaRepository = reservaRepository;
    this.socioRepository = socioRepository;
  }

  async execute({ socioId, claseId }) {
    const socio = await this.socioRepository.findById(socioId);
    if (!socio) {
      const error = new Error('El socio especificado no existe');
      error.statusCode = 404;
      throw error;
    }

    if (!socio.estaActivo()) {
      const error = new Error(`El socio se encuentra en estado ${socio.estado} y no puede reservar clases`);
      error.statusCode = 400;
      throw error;
    }

    const clase = await this.reservaRepository.findClaseById(claseId);
    if (!clase) {
      const error = new Error('La clase especificada no existe');
      error.statusCode = 404;
      throw error;
    }

    if (!clase.tieneCupoDisponible()) {
      const error = new Error('No hay cupos disponibles para esta clase');
      error.statusCode = 400;
      throw error;
    }

    return await this.reservaRepository.reservarCupoTransaction({ socioId, claseId });
  }
}