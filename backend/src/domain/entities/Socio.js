export class Socio {
  constructor({ id = null, dni, nombres, apellidos, email, telefono = null, membresiaId, estado = 'ACTIVO', fechaRegistro = null }) {
    this.id = id;
    this.dni = dni;
    this.nombres = nombres;
    this.apellidos = apellidos;
    this.email = email;
    this.telefono = telefono;
    this.membresiaId = membresiaId;
    this.estado = estado;
    this.fechaRegistro = fechaRegistro;
  }

  estaActivo() {
    return this.estado === 'ACTIVO';
  }
}