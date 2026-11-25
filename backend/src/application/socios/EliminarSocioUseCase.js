export class EliminarSocioUseCase {
  constructor(socioRepository) {
    this.socioRepository = socioRepository;
  }
  async execute(id) {
    const eliminado = await this.socioRepository.delete(id);
    if (!eliminado) {
      const error = new Error('Socio no encontrado');
      error.statusCode = 404;
      throw error;
    }
    return true;
  }
}