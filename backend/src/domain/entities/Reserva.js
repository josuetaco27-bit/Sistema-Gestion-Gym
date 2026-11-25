export class Reserva {
  constructor({ id = null, socioId, claseId, estado = 'CONFIRMADA', fechaReserva = null }) {
    this.id = id;
    this.socioId = socioId;
    this.claseId = claseId;
    this.estado = estado;
    this.fechaReserva = fechaReserva;
  }
}