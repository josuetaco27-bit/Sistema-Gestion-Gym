import { Router } from 'express';

export const createPagoRouter = (pagoController) => {
  const router = Router();
  router.get('/pagos', pagoController.listarPagos);
  router.post('/pagos/procesar', pagoController.procesarPago);
  return router;
};