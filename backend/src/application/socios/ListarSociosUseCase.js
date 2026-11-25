export class ListarSociosUseCase {
  constructor(socioRepository) {
    this.socioRepository = socioRepository;
  }
  async execute() {
    return await this.socioRepository.findAll();
  }
}