import { Router } from 'express';
import { validarIdParam, validarSocioInput } from '../middlewares/validator.middleware.js';

export const createSocioRouter = (socioController) => {
  const router = Router();

  router.get('/membresias', socioController.listarMembresias);

  router.get('/socios', socioController.findAll);
  router.get('/socios/:id', validarIdParam, socioController.findById);
  router.post('/socios', validarSocioInput, socioController.create);
  router.put('/socios/:id', validarIdParam, validarSocioInput, socioController.update);
  router.delete('/socios/:id', validarIdParam, socioController.delete);

  return router;
};