export class PagoController {
  constructor({ procesarPagoUseCase, pagoRepository }) {
    this.procesarPagoUseCase = procesarPagoUseCase;
    this.pagoRepository = pagoRepository;
  }

  listarPagos = async (req, res, next) => {
    try {
      const pagos = await this.pagoRepository.findAll();
      res.status(200).json(pagos);
    } catch (error) {
      next(error);
    }
  };

  procesarPago = async (req, res, next) => {
    try {
      const resultado = await this.procesarPagoUseCase.execute(req.body);
      res.status(201).json(resultado);
    } catch (error) {
      next(error);
    }
  };
}