export class ListarReservasUseCase {
  constructor(reservaRepository) {
    this.reservaRepository = reservaRepository;
  }
  async execute() {
    return await this.reservaRepository.findAllReservas();
  }
}