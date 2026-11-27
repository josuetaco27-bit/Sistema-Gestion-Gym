import { Router } from 'express';
import { validarIdParam, validarSocioInput } from '../middlewares/validator.middleware.js';
import { verificarToken, autorizarRoles } from '../middlewares/auth.middleware.js';

export const createSocioRouter = (socioController) => {
  const router = Router();

  router.get('/membresias', socioController.listarMembresias);

  router.get('/socios', socioController.findAll);
  router.get('/socios/:id', validarIdParam, socioController.findById);
  router.post('/socios', validarSocioInput, socioController.create);
  router.put('/socios/:id', validarIdParam, validarSocioInput, socioController.update);
  router.delete('/socios/:id', verificarToken, autorizarRoles('ADMIN'), validarIdParam, socioController.delete);

  // Ruta administrativa protegida por JWT + RBAC (ESC-04)
  router.get('/admin/reportes', verificarToken, autorizarRoles('ADMIN'), (req, res) => {
    res.status(200).json({
      usuario: req.user.email,
      rol: req.user.rol,
      reporte: 'Resumen financiero autorizado',
    });
  });

  return router;
};