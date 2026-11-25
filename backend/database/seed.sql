-- ==========================================================
-- DATOS INICIALES (SEED): SISTEMA DE GESTIÓN DE GIMNASIO
-- ==========================================================

-- 1. Membresías base
INSERT INTO membresias (nombre, precio, duracion_dias, descripcion) VALUES
('Básica Mensual', 80.00, 30, 'Acceso ilimitado a sala de musculación y cardio de lunes a sábado.'),
('Trimestral Fit', 210.00, 90, 'Acceso total a máquinas y 2 clases grupales por semana.'),
('Anual VIP', 750.00, 365, 'Acceso ilimitado 24/7, todas las clases grupales y evaluación nutricional mensual.');

-- 2. Socios de prueba
INSERT INTO socios (dni, nombres, apellidos, email, telefono, membresia_id, estado) VALUES
('71234567', 'Carlos', 'Mendoza Ruiz', 'carlos.mendoza@email.com', '987654321', 1, 'ACTIVO'),
('72345678', 'Lucía', 'Fernández Torres', 'lucia.fernandez@email.com', '912345678', 3, 'ACTIVO'),
('73456789', 'Jorge', 'Paredes Silva', 'jorge.paredes@email.com', '998877665', 2, 'INACTIVO');

-- 3. Clases grupales de prueba
INSERT INTO clases (nombre, entrenador, horario, cupo_maximo, cupos_disponibles) VALUES
('CrossFit Intensivo', 'Diego Ramírez', 'Lunes y Miércoles 08:00 AM', 15, 14),
('Yoga & Movilidad', 'Valeria Gómez', 'Martes y Jueves 06:00 PM', 20, 20),
('Spinning Cardio', 'Andrés Castro', 'Viernes 07:00 PM', 12, 11);

-- 4. Reservas iniciales (coherentes con los cupos descontados arriba)
INSERT INTO reservas (socio_id, clase_id, estado) VALUES
(1, 1, 'CONFIRMADA'),
(2, 3, 'CONFIRMADA');