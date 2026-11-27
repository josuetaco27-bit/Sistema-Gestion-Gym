import { Router } from 'express';
import { generarToken } from '../middlewares/auth.middleware.js';

export const createAuthRouter = () => {
  const router = Router();

  router.post('/auth/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email y contraseña requeridos' });
    }

    // Usuarios base del sistema para emisión de token JWT con rol RBAC
    if (email === 'admin@gymsystem.com' && password === 'Admin123*') {
      const token = generarToken({ id: 1, email, rol: 'ADMIN' });
      return res.status(200).json({ token, rol: 'ADMIN', expiresIn: '8h' });
    }

    if (email === 'recepcion@gymsystem.com' && password === 'Recep123*') {
      const token = generarToken({ id: 2, email, rol: 'RECEPCION' });
      return res.status(200).json({ token, rol: 'RECEPCION', expiresIn: '8h' });
    }

    return res.status(401).json({ message: 'Credenciales inválidas' });
  });

  return router;
};