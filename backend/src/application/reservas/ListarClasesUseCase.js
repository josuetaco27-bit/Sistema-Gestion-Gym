export class ListarClasesUseCase {
  constructor(reservaRepository) {
    this.reservaRepository = reservaRepository;
  }
  async execute() {
    return await this.reservaRepository.findAllClases();
  }
}