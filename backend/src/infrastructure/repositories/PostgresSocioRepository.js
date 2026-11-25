import { ISocioRepository } from '../../domain/repositories/ISocioRepository.js';
import { Socio } from '../../domain/entities/Socio.js';
import { pool } from '../config/db.js';

export class PostgresSocioRepository extends ISocioRepository {
  mapRowToEntity(row) {
    return new Socio({
      id: row.id,
      dni: row.dni,
      nombres: row.nombres,
      apellidos: row.apellidos,
      email: row.email,
      telefono: row.telefono,
      membresiaId: row.membresia_id,
      estado: row.estado,
      fechaRegistro: row.fecha_registro,
    });
  }

  async findAll() {
    const { rows } = await pool.query('SELECT * FROM socios ORDER BY id ASC');
    return rows.map((row) => this.mapRowToEntity(row));
  }

  async findById(id) {
    const { rows } = await pool.query('SELECT * FROM socios WHERE id = $1', [id]);
    return rows.length ? this.mapRowToEntity(rows[0]) : null;
  }

  async create(socio) {
    try {
      const query = `
        INSERT INTO socios (dni, nombres, apellidos, email, telefono, membresia_id, estado)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
      `;
      const values = [
        socio.dni,
        socio.nombres,
        socio.apellidos,
        socio.email,
        socio.telefono,
        socio.membresiaId,
        socio.estado || 'ACTIVO',
      ];
      const { rows } = await pool.query(query, values);
      return this.mapRowToEntity(rows[0]);
    } catch (err) {
      if (err.code === '23505') {
        const error = new Error('El DNI o email ya se encuentra registrado');
        error.statusCode = 400;
        throw error;
      }
      if (err.code === '23503') {
        const error = new Error('El membresiaId especificado no existe');
        error.statusCode = 400;
        throw error;
      }
      throw err;
    }
  }

  async update(id, socio) {
    try {
      const query = `
        UPDATE socios
        SET dni = $1, nombres = $2, apellidos = $3, email = $4, telefono = $5, membresia_id = $6, estado = $7
        WHERE id = $8
        RETURNING *
      `;
      const values = [
        socio.dni,
        socio.nombres,
        socio.apellidos,
        socio.email,
        socio.telefono,
        socio.membresiaId,
        socio.estado,
        id,
      ];
      const { rows } = await pool.query(query, values);
      return rows.length ? this.mapRowToEntity(rows[0]) : null;
    } catch (err) {
      if (err.code === '23505' || err.code === '23503') {
        const error = new Error('Datos duplicados o membresiaId inválido');
        error.statusCode = 400;
        throw error;
      }
      throw err;
    }
  }

  async delete(id) {
    const { rowCount } = await pool.query('DELETE FROM socios WHERE id = $1', [id]);
    return rowCount > 0;
  }

  async findAllMembresias() {
    const { rows } = await pool.query('SELECT id, nombre, precio::float, duracion_dias AS "duracionDias" FROM membresias ORDER BY id ASC');
    return rows;
  }
}