import { Clase } from '../../domain/entities/Clase.js';

export class CrearClaseUseCase {
  constructor(reservaRepository) {
    this.reservaRepository = reservaRepository;
  }
  async execute(datos) {
    const nuevaClase = new Clase(datos);
    return await this.reservaRepository.createClase(nuevaClase);
  }
}