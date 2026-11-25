import { IReservaRepository } from '../../domain/repositories/IReservaRepository.js';
import { Clase } from '../../domain/entities/Clase.js';
import { Reserva } from '../../domain/entities/Reserva.js';
import { pool } from '../config/db.js';

export class PostgresReservaRepository extends IReservaRepository {
  mapClaseToEntity(row) {
    return new Clase({
      id: row.id,
      nombre: row.nombre,
      entrenador: row.entrenador,
      horario: row.horario,
      cupoMaximo: row.cupo_maximo,
      cuposDisponibles: row.cupos_disponibles,
    });
  }

  mapReservaToEntity(row) {
    return new Reserva({
      id: row.id,
      socioId: row.socio_id,
      claseId: row.clase_id,
      estado: row.estado,
      fechaReserva: row.fecha_reserva,
    });
  }

  async findAllClases() {
    const { rows } = await pool.query('SELECT * FROM clases ORDER BY horario ASC');
    return rows.map((row) => this.mapClaseToEntity(row));
  }

  async findClaseById(id) {
    const { rows } = await pool.query('SELECT * FROM clases WHERE id = $1', [id]);
    return rows.length ? this.mapClaseToEntity(rows[0]) : null;
  }

  async createClase(clase) {
    const query = `
      INSERT INTO clases (nombre, entrenador, horario, cupo_maximo, cupos_disponibles)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    const values = [clase.nombre, clase.entrenador, clase.horario, clase.cupoMaximo, clase.cupoMaximo];
    const { rows } = await pool.query(query, values);
    return this.mapClaseToEntity(rows[0]);
  }

  async findAllReservas() {
    const { rows } = await pool.query('SELECT * FROM reservas ORDER BY fecha_reserva DESC');
    return rows.map((row) => this.mapReservaToEntity(row));
  }

  async reservarCupoTransaction({ socioId, claseId }) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const updateRes = await client.query(
        `UPDATE clases
         SET cupos_disponibles = cupos_disponibles - 1
         WHERE id = $1 AND cupos_disponibles > 0
         RETURNING id`,
        [claseId]
      );

      if (updateRes.rowCount === 0) {
        const error = new Error('No hay cupos disponibles para esta clase');
        error.statusCode = 400;
        throw error;
      }

      const insertRes = await client.query(
        `INSERT INTO reservas (socio_id, clase_id, estado)
         VALUES ($1, $2, 'CONFIRMADA')
         RETURNING *`,
        [socioId, claseId]
      );

      await client.query('COMMIT');
      return this.mapReservaToEntity(insertRes.rows[0]);
    } catch (err) {
      await client.query('ROLLBACK');
      if (err.code === '23505') {
        const error = new Error('El socio ya tiene una reserva confirmada en esta clase');
        error.statusCode = 400;
        throw error;
      }
      throw err;
    } finally {
      client.release();
    }
  }
}