export class IReservaRepository {
  async findAllClases() { throw new Error('Método no implementado'); }
  async findClaseById(id) { throw new Error('Método no implementado'); }
  async createClase(clase) { throw new Error('Método no implementado'); }
  async findAllReservas() { throw new Error('Método no implementado'); }
  async reservarCupoTransaction({ socioId, claseId }) { throw new Error('Método no implementado'); }
}