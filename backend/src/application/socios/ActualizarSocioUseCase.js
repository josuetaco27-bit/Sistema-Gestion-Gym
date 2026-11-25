import { Socio } from '../../domain/entities/Socio.js';

export class ActualizarSocioUseCase {
  constructor(socioRepository) {
    this.socioRepository = socioRepository;
  }
  async execute(id, datos) {
    const existente = await this.socioRepository.findById(id);
    if (!existente) {
      const error = new Error('Socio no encontrado');
      error.statusCode = 404;
      throw error;
    }
    const socioActualizado = new Socio({ ...existente, ...datos, id });
    return await this.socioRepository.update(id, socioActualizado);
  }
}