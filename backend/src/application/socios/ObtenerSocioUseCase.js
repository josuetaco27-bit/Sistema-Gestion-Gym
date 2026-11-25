export class ObtenerSocioUseCase {
  constructor(socioRepository) {
    this.socioRepository = socioRepository;
  }
  async execute(id) {
    const socio = await this.socioRepository.findById(id);
    if (!socio) {
      const error = new Error('Socio no encontrado');
      error.statusCode = 404;
      throw error;
    }
    return socio;
  }
}