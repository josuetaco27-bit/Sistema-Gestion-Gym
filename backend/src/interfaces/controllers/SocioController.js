export class SocioController {
  constructor({ listarSociosUseCase, obtenerSocioUseCase, registrarSocioUseCase, actualizarSocioUseCase, eliminarSocioUseCase, socioRepository }) {
    this.listarSociosUseCase = listarSociosUseCase;
    this.obtenerSocioUseCase = obtenerSocioUseCase;
    this.registrarSocioUseCase = registrarSocioUseCase;
    this.actualizarSocioUseCase = actualizarSocioUseCase;
    this.eliminarSocioUseCase = eliminarSocioUseCase;
    this.socioRepository = socioRepository;
  }

  listarMembresias = async (req, res, next) => {
    try {
      const membresias = await this.socioRepository.findAllMembresias();
      res.status(200).json(membresias);
    } catch (error) {
      next(error);
    }
  };

  findAll = async (req, res, next) => {
    try {
      const socios = await this.listarSociosUseCase.execute();
      res.status(200).json(socios);
    } catch (error) {
      next(error);
    }
  };

  findById = async (req, res, next) => {
    try {
      const socio = await this.obtenerSocioUseCase.execute(Number(req.params.id));
      res.status(200).json(socio);
    } catch (error) {
      next(error);
    }
  };

  create = async (req, res, next) => {
    try {
      const nuevoSocio = await this.registrarSocioUseCase.execute(req.body);
      res.status(201).json(nuevoSocio);
    } catch (error) {
      next(error);
    }
  };

  update = async (req, res, next) => {
    try {
      const socioActualizado = await this.actualizarSocioUseCase.execute(Number(req.params.id), req.body);
      res.status(200).json(socioActualizado);
    } catch (error) {
      next(error);
    }
  };

  delete = async (req, res, next) => {
    try {
      await this.eliminarSocioUseCase.execute(Number(req.params.id));
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}