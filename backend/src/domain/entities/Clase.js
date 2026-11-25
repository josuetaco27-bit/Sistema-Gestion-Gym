export class Clase {
  constructor({ id = null, nombre, entrenador, horario, cupoMaximo, cuposDisponibles = null }) {
    this.id = id;
    this.nombre = nombre;
    this.entrenador = entrenador;
    this.horario = horario;
    this.cupoMaximo = cupoMaximo;
    this.cuposDisponibles = cuposDisponibles ?? cupoMaximo;
  }

  tieneCupoDisponible() {
    return this.cuposDisponibles > 0;
  }
}