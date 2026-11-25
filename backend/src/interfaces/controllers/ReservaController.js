export class ReservaController {
  constructor({ listarClasesUseCase, crearClaseUseCase, listarReservasUseCase, reservarCupoUseCase }) {
    this.listarClasesUseCase = listarClasesUseCase;
    this.crearClaseUseCase = crearClaseUseCase;
    this.listarReservasUseCase = listarReservasUseCase;
    this.reservarCupoUseCase = reservarCupoUseCase;
  }

  listarClases = async (req, res, next) => {
    try {
      const clases = await this.listarClasesUseCase.execute();
      res.status(200).json(clases);
    } catch (error) {
      next(error);
    }
  };

  crearClase = async (req, res, next) => {
    try {
      const nuevaClase = await this.crearClaseUseCase.execute(req.body);
      res.status(201).json(nuevaClase);
    } catch (error) {
      next(error);
    }
  };

  listarReservas = async (req, res, next) => {
    try {
      const reservas = await this.listarReservasUseCase.execute();
      res.status(200).json(reservas);
    } catch (error) {
      next(error);
    }
  };

  reservarCupo = async (req, res, next) => {
    try {
      const reserva = await this.reservarCupoUseCase.execute(req.body);
      res.status(201).json(reserva);
    } catch (error) {
      next(error);
    }
  };
}