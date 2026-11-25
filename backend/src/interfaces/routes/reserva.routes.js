import { Router } from 'express';
import { validarClaseInput, validarReservaInput } from '../middlewares/validator.middleware.js';

export const createReservaRouter = (reservaController) => {
  const router = Router();

  router.get('/clases', reservaController.listarClases);
  router.post('/clases', validarClaseInput, reservaController.crearClase);

  router.get('/reservas', reservaController.listarReservas);
  router.post('/reservas', validarReservaInput, reservaController.reservarCupo);

  return router;
};