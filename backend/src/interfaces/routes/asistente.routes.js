import { Router } from 'express';
import { verificarToken } from '../middlewares/auth.middleware.js';

export function createAsistenteRouter(consultarAsistenteUseCase) {
  const router = Router();

  router.post('/asistente/consultar', verificarToken, async (req, res, next) => {
    try {
      const { pregunta } = req.body;
      const resultado = await consultarAsistenteUseCase.execute({
        pregunta,
        rol: req.user?.rol || 'RECEPCION',
      });
      res.json(resultado);
    } catch (error) {
      next(error);
    }
  });

  return router;
}