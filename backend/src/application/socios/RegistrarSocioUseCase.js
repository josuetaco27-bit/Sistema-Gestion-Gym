import { Socio } from '../../domain/entities/Socio.js';

export class RegistrarSocioUseCase {
  constructor(socioRepository) {
    this.socioRepository = socioRepository;
  }
  async execute(datos) {
    const nuevoSocio = new Socio(datos);
    return await this.socioRepository.create(nuevoSocio);
  }
}