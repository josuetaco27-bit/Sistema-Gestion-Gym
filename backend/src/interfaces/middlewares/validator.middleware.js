export const validarIdParam = (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ message: 'El parámetro id debe ser un entero positivo' });
  }
  next();
};

export const validarSocioInput = (req, res, next) => {
  const { dni, nombres, apellidos, email, membresiaId } = req.body;

  if (!dni || typeof dni !== 'string' || dni.trim().length < 8 || dni.trim().length > 12) {
    return res.status(400).json({ message: 'El campo dni es obligatorio y debe tener entre 8 y 12 caracteres' });
  }
  if (!nombres || typeof nombres !== 'string' || nombres.trim().length < 2) {
    return res.status(400).json({ message: 'El campo nombres es obligatorio (mínimo 2 caracteres)' });
  }
  if (!apellidos || typeof apellidos !== 'string' || apellidos.trim().length < 2) {
    return res.status(400).json({ message: 'El campo apellidos es obligatorio (mínimo 2 caracteres)' });
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    return res.status(400).json({ message: 'El campo email es obligatorio y debe tener formato válido' });
  }
  if (!Number.isInteger(membresiaId) || membresiaId < 1) {
    return res.status(400).json({ message: 'El campo membresiaId es obligatorio y debe ser un entero >= 1' });
  }
  next();
};

export const validarClaseInput = (req, res, next) => {
  const { nombre, entrenador, horario, cupoMaximo } = req.body;

  if (!nombre || typeof nombre !== 'string') {
    return res.status(400).json({ message: 'El nombre de la clase es obligatorio' });
  }
  if (!entrenador || typeof entrenador !== 'string') {
    return res.status(400).json({ message: 'El nombre del entrenador es obligatorio' });
  }
  if (!horario || Number.isNaN(Date.parse(horario))) {
    return res.status(400).json({ message: 'El campo horario debe ser una fecha/hora ISO válida' });
  }
  if (!Number.isInteger(cupoMaximo) || cupoMaximo < 1) {
    return res.status(400).json({ message: 'El cupoMaximo debe ser un entero mayor o igual a 1' });
  }
  next();
};

export const validarReservaInput = (req, res, next) => {
  const { socioId, claseId } = req.body;

  if (!Number.isInteger(socioId) || socioId < 1) {
    return res.status(400).json({ message: 'El campo socioId es obligatorio y debe ser un entero >= 1' });
  }
  if (!Number.isInteger(claseId) || claseId < 1) {
    return res.status(400).json({ message: 'El campo claseId es obligatorio y debe ser un entero >= 1' });
  }
  next();
};