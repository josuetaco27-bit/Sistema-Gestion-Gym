-- ==========================================================
-- ESQUEMA DE BASE DE DATOS: SISTEMA DE GESTIÓN DE GIMNASIO
-- ==========================================================

-- Limpiar tablas si existen (en orden inverso por llaves foráneas)
DROP TABLE IF EXISTS reservas CASCADE;
DROP TABLE IF EXISTS clases CASCADE;
DROP TABLE IF EXISTS socios CASCADE;
DROP TABLE IF EXISTS membresias CASCADE;

-- 1. Tabla de Membresías (Planes disponibles)
CREATE TABLE membresias (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    precio DECIMAL(10, 2) NOT NULL CHECK (precio >= 0),
    duracion_dias INTEGER NOT NULL CHECK (duracion_dias > 0),
    descripcion TEXT,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabla de Socios
CREATE TABLE socios (
    id SERIAL PRIMARY KEY,
    dni VARCHAR(15) NOT NULL UNIQUE,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    telefono VARCHAR(20),
    membresia_id INTEGER REFERENCES membresias(id) ON DELETE SET NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'ACTIVO' CHECK (estado IN ('ACTIVO', 'INACTIVO', 'SUSPENDIDO')),
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabla de Clases Grupales
CREATE TABLE clases (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    entrenador VARCHAR(100) NOT NULL,
    horario VARCHAR(100) NOT NULL,
    cupo_maximo INTEGER NOT NULL CHECK (cupo_maximo > 0),
    cupos_disponibles INTEGER NOT NULL CHECK (cupos_disponibles >= 0 AND cupos_disponibles <= cupo_maximo),
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Tabla de Reservas de Cupos
CREATE TABLE reservas (
    id SERIAL PRIMARY KEY,
    socio_id INTEGER NOT NULL REFERENCES socios(id) ON DELETE CASCADE,
    clase_id INTEGER NOT NULL REFERENCES clases(id) ON DELETE CASCADE,
    estado VARCHAR(20) NOT NULL DEFAULT 'CONFIRMADA' CHECK (estado IN ('CONFIRMADA', 'CANCELADA')),
    fecha_reserva TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    -- Evita que un mismo socio reserve dos veces la misma clase activa
    CONSTRAINT uq_socio_clase UNIQUE (socio_id, clase_id)
);

-- Índices para optimizar consultas frecuentes
CREATE INDEX idx_socios_dni ON socios(dni);
CREATE INDEX idx_reservas_socio ON reservas(socio_id);
CREATE INDEX idx_reservas_clase ON reservas(clase_id);