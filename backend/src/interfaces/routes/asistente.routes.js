import { Router } from 'express';
import { verificarToken } from '../middlewares/auth.middleware.js';

export function createAsistenteRouter(consultarAsistenteUseCase) {
  const router = Router();

  router.post('/asistente/consultar', verificarToken, async (req, res, next) => {
    try {
      const { pregunta, historial = [] } = req.body;
      const resultado = await consultarAsistenteUseCase.execute({
        pregunta,
        historial,
        rol: req.user?.rol || 'RECEPCION',
      });
      res.json(resultado);
    } catch (error) {
      next(error);
    }
  });

  return router;
}